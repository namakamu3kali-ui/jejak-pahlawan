import csv
import json
import os
import re
import unicodedata
from difflib import SequenceMatcher
from io import BytesIO
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = ROOT / "foto dan quote 216 Pahlawan.pdf"
CSV_PATH = ROOT / "SI-CPN_Data_PN_Dengan_Transisi.csv"
IMG_OUT_DIR = ROOT / "public" / "images" / "pahlawan"
DATA_OUT_DIR = ROOT / "data"

IMG_OUT_DIR.mkdir(parents=True, exist_ok=True)
DATA_OUT_DIR.mkdir(parents=True, exist_ok=True)


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = text.lower().strip()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")


def normalize_name(name: str) -> str:
    s = name.lower().strip()
    # Remove common titles/honorifics for matching
    titles = [
        r"\bprof\.?", r"\bmr\.?", r"\bdr\.?", r"\bdrs\.?", r"\bir\.?", r"\bh\.?", r"\bhj\.?",
        r"\bkh\.?", r"\bk\.h\.?", r"\bkiai\s+haji\b", r"\bk\.h\b",
        r"\bjend\.?", r"\bjenderal\b", r"\bmayjen\.?", r"\bletjen\.?", r"\bbrigjen\.?",
        r"\bkol\.?", r"\bkolonel\b", r"\bkapten\b", r"\blaks\.?", r"\blaksamana\b",
        r"\bmarsda\.?", r"\bmarsma\.?", r"\bkomjen\.?", r"\bpol\.?", r"\bpurn\.?",
        r"\banm\.?", r"\bczi\.?", r"\btki\.?", r"\blaut\b", r"\btni\b", r"\bsh\b", r"\bs\.h\.?",
        r"\bmgr\.?", r"\bsj\b", r"\br\.a\.?", r"\br\.e\.?", r"\br\.h\.?", r"\br\.s\.?",
        r"\braden\b", r"\br\.", r"\bsri\s+susuhunan\b", r"\bsultan\b", r"\bteuku\b",
        r"\btgk\.?", r"\btengku\b", r"\bdatuk\b", r"\btuan\b", r"\bnyai\b", r"\bnyi\b",
        r"\bki\b", r"\bkyai\b", r"\bpangeran\b", r"\bcut\b", r"\bdrg\.?", r"\bdrh\.?"
    ]
    s = re.sub(r"[(),\"'`]", " ", s)
    s_no_titles = s
    for t in titles:
        s_no_titles = re.sub(t, " ", s_no_titles)
    s_no_titles = re.sub(r"[^a-z0-9]+", " ", s_no_titles).strip()
    # Normalize old/new Indonesian spelling variations
    s_no_titles = s_no_titles.replace("oe", "u").replace("dj", "j").replace("tj", "c").replace("j", "y")
    return re.sub(r"\s+", " ", s_no_titles).strip()


def simple_clean(name: str) -> str:
    s = name.lower().strip()
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


MONTH_PATTERN = r"(?:januari|februari|pebruari|maret|april|mei|juni|juli|agustus|september|oktober|november|nopember|desember|jan|feb|mar|apr|jun|jul|agu|ags|sep|okt|nov|des)"
DATE_RANGE_RE = re.compile(
    rf"(?:\d{{1,2}}\s+{MONTH_PATTERN}\s+\d{{4}}|\d{{4}}|\?)\s*[-–—]\s*(?:\d{{1,2}}\s+{MONTH_PATTERN}\s+\d{{4}}|\d{{4}}|\?)",
    re.IGNORECASE,
)


def parse_even_page_text(raw_text: str):
    lines = [ln.strip() for ln in raw_text.splitlines() if ln.strip()]
    # Remove standalone opening quote glyph lines like “ or "
    cleaned_lines = [ln for ln in lines if ln not in {"“", "”", '"', "'", "«", "»"}]

    full_text = "\n".join(cleaned_lines)

    # Extract quote between curly or straight double quotes (also allow “ as closing quote)
    quote = ""
    quote_match = re.search(r"[“\"]([^”\"“]{8,})[”\"“]", full_text, re.DOTALL)
    if quote_match:
        quote = re.sub(r"\s+", " ", quote_match.group(1)).strip()
        remaining = (full_text[:quote_match.start()] + "\n" + full_text[quote_match.end():]).strip()
    else:
        # Unclosed quote: collect lines starting at “ up to a sentence-ending period before name/date
        q_start = re.search(r"[“\"]([^\n]+(?:\n[^\n]+)*?\.)\s*(?=\n|$)", full_text)
        if q_start:
            quote = re.sub(r"\s+", " ", q_start.group(1)).strip("“”\"' ")
            remaining = (full_text[:q_start.start()] + "\n" + full_text[q_start.end():]).strip()
        else:
            remaining = full_text

    rem_lines = [ln.strip() for ln in remaining.splitlines() if ln.strip() and ln.strip() not in {"“", "”", '"'}]

    # Extract birth - death date line
    birth_str = ""
    death_str = ""
    date_line_idx = None
    for i, ln in enumerate(rem_lines):
        m = DATE_RANGE_RE.search(ln)
        if m:
            date_line_idx = i
            parts = re.split(r"\s*[-–—]\s*", m.group(0), maxsplit=1)
            if len(parts) == 2:
                birth_str = parts[0].strip()
                death_str = parts[1].strip()
            break

    non_date_lines = [ln for i, ln in enumerate(rem_lines) if i != date_line_idx]

    return {
        "quote": quote,
        "birth_pdf": birth_str,
        "death_pdf": death_str,
        "candidate_lines": non_date_lines,
        "raw_text": raw_text,
    }


def extract_portrait_image(doc, page, out_path: Path) -> bool:
    imgs = page.get_images(full=True)
    candidates = []
    for img in imgs:
        xref = img[0]
        base = doc.extract_image(xref)
        w, h = base["width"], base["height"]
        sz = len(base["image"])
        # Skip the repeated background frame template (1412x1418 or 1425x1418)
        if (w, h) in {(1412, 1418), (1425, 1418)} and sz in {459985, 482362}:
            continue
        if w < 80 or h < 80:
            continue
        candidates.append((w * h, sz, base["image"]))

    if not candidates:
        # Fallback: render the page clip if no separate portrait image found
        pix = page.get_pixmap(dpi=150)
        img_obj = Image.open(BytesIO(pix.tobytes("png"))).convert("RGB")
    else:
        # Pick the highest-resolution portrait image
        candidates.sort(key=lambda x: (x[0], x[1]), reverse=True)
        img_bytes = candidates[0][2]
        img_obj = Image.open(BytesIO(img_bytes))
        if img_obj.mode in ("RGBA", "LA", "P"):
            bg = Image.new("RGB", img_obj.size, (245, 240, 230))
            if img_obj.mode == "P":
                img_obj = img_obj.convert("RGBA")
            bg.paste(img_obj, mask=img_obj.split()[-1] if "A" in img_obj.mode else None)
            img_obj = bg
        else:
            img_obj = img_obj.convert("RGB")

    # Resize to max 720px on longest edge for fast web loading
    img_obj.thumbnail((720, 900), Image.Resampling.LANCZOS)
    img_obj.save(out_path, format="JPEG", quality=84, optimize=True)
    return True


def score_match(csv_name: str, candidate_lines: list[str]) -> tuple[float, str]:
    c_simple = simple_clean(csv_name)
    c_norm = normalize_name(csv_name)
    best_score = 0.0
    best_line = ""

    # Try each individual line and also joined consecutive lines
    pool = list(candidate_lines)
    if len(candidate_lines) >= 2:
        pool.append(" ".join(candidate_lines[:2]))
        pool.append(" ".join(candidate_lines[-2:]))

    for line in pool:
        l_simple = simple_clean(line)
        l_norm = normalize_name(line)
        if not l_simple:
            continue
        if l_simple == c_simple:
            return 1.0, line
        if l_norm and c_norm and l_norm == c_norm:
            return 0.98, line

        s1 = SequenceMatcher(None, c_simple, l_simple).ratio()
        s2 = SequenceMatcher(None, c_norm, l_norm).ratio() if (c_norm and l_norm) else 0.0
        # Token overlap bonus
        t1 = set(c_norm.split())
        t2 = set(l_norm.split())
        tok = (2 * len(t1 & t2) / (len(t1) + len(t2))) if (t1 and t2) else 0.0
        score = max(s1, s2, 0.5 * s2 + 0.5 * tok)
        if score > best_score:
            best_score = score
            best_line = line

    return best_score, best_line


def main():
    print("Loading CSV...")
    with open(CSV_PATH, encoding="utf-8-sig", newline="") as f:
        csv_rows = list(csv.DictReader(f))
    print(f"Loaded {len(csv_rows)} CSV rows.")

    print("Opening PDF...")
    doc = pymupdf.open(str(PDF_PATH))
    num_pairs = len(doc) // 2
    print(f"PDF has {len(doc)} pages -> {num_pairs} hero pairs.")

    pdf_entries = []
    for pair_idx in range(num_pairs):
        odd_idx = pair_idx * 2
        even_idx = pair_idx * 2 + 1
        even_text = doc[even_idx].get_text("text")
        parsed = parse_even_page_text(even_text)
        parsed["pair_idx"] = pair_idx
        parsed["odd_page"] = odd_idx + 1
        parsed["even_page"] = even_idx + 1
        pdf_entries.append(parsed)

    # Match each PDF entry to the best CSV row (greedy by highest score, 1-to-1)
    pair_scores = []
    for p_idx, p in enumerate(pdf_entries):
        for c_idx, row in enumerate(csv_rows):
            sc, matched_line = score_match(row["Nama"], p["candidate_lines"])
            if sc >= 0.45:
                pair_scores.append((sc, p_idx, c_idx, matched_line))

    pair_scores.sort(key=lambda x: x[0], reverse=True)
    matched_pdf = {}
    matched_csv = {}
    for sc, p_idx, c_idx, matched_line in pair_scores:
        if p_idx in matched_pdf or c_idx in matched_csv:
            continue
        matched_pdf[p_idx] = (c_idx, sc, matched_line)
        matched_csv[c_idx] = (p_idx, sc, matched_line)

    print(f"Matched {len(matched_csv)} / {num_pairs} PDF entries to CSV rows.")

    # Extract images for matched heroes and build merged records
    merged = []
    used_slugs = set()
    unmatched_csv_names = []

    for c_idx, row in enumerate(csv_rows):
        no_val = int(row["No"].strip()) if row["No"].strip().isdigit() else (c_idx + 1)
        nama = row["Nama"].strip()
        base_slug = slugify(nama) or f"pahlawan-{no_val}"
        slug = base_slug
        if slug in used_slugs:
            slug = f"{base_slug}-{no_val}"
        used_slugs.add(slug)

        photo_url = "/images/pahlawan/default-placeholder.svg"
        has_photo = False
        quote = ""
        epithet = ""
        birth_date = row.get("Tanggal/tahun lahir", "").strip()
        death_date = row.get("Tanggal/tahun wafat", "").strip()
        match_score = 0.0

        if c_idx in matched_csv:
            p_idx, sc, matched_line = matched_csv[c_idx]
            match_score = round(sc, 3)
            p = pdf_entries[p_idx]
            quote = p["quote"]
            if not birth_date and p["birth_pdf"]:
                birth_date = p["birth_pdf"]
            if not death_date and p["death_pdf"]:
                death_date = p["death_pdf"]
            # Epithet = other candidate line that is not the matched name line
            other_lines = [ln for ln in p["candidate_lines"] if ln != matched_line and len(ln) <= 90]
            if other_lines:
                epithet = other_lines[0]

            # Extract portrait image (skip if already extracted for fast re-runs)
            out_img = IMG_OUT_DIR / f"{slug}.jpg"
            if not out_img.exists():
                extract_portrait_image(doc, doc[p["odd_page"] - 1], out_img)
            photo_url = f"/images/pahlawan/{slug}.jpg"
            has_photo = True
        else:
            unmatched_csv_names.append(nama)

        tahun_sk_raw = row.get("Tahun SK", "").strip()
        tahun_sk = int(re.search(r"\d{4}", tahun_sk_raw).group(0)) if re.search(r"\d{4}", tahun_sk_raw) else None

        merged.append({
            "no": no_val,
            "slug": slug,
            "nama": nama,
            "julukan": epithet,
            "provinsi": row.get("Provinsi", "").strip(),
            "noSk": row.get("No SK", "").strip(),
            "tanggalSk": row.get("Tanggal SK", "").strip(),
            "tahunSk": tahun_sk,
            "tempatLahir": row.get("Tempat lahir", "").strip(),
            "tanggalLahir": birth_date,
            "tempatWafat": row.get("Tempat wafat", "").strip(),
            "tanggalWafat": death_date,
            "namaMakam": row.get("Nama makam", "").strip(),
            "alamatMakam": row.get("Alamat makam", "").strip(),
            "tautanMaps": row.get("Tautan maps", "").strip(),
            "fotoUrl": photo_url,
            "hasPhoto": has_photo,
            "quote": quote,
            "biografi": "",
            # PRIVATE INTERNAL FIELDS — NEVER EXPOSED IN PUBLIC API OR PUBLIC PAGES
            "petugasMakam": row.get("Petugas makam", "").strip(),
            "kontakPetugas": row.get("Kontak petugas", "").strip(),
            "sumberPetugas": row.get("Sumber petugas", "").strip(),
            "catatanInternal": row.get("Catatan", "").strip(),
            "matchScore": match_score,
        })

    unmatched_pdf_info = []
    for p_idx, p in enumerate(pdf_entries):
        if p_idx not in matched_pdf:
            unmatched_pdf_info.append({
                "pair_idx": p_idx + 1,
                "even_page": p["even_page"],
                "candidate_lines": p["candidate_lines"],
                "quote": p["quote"][:80],
            })

    with open(DATA_OUT_DIR / "heroes_merged.json", "w", encoding="utf-8") as f:
        json.dump(merged, f, ensure_ascii=False, indent=2)

    report = {
        "total_csv": len(csv_rows),
        "total_pdf_pairs": num_pairs,
        "total_matched": len(matched_csv),
        "with_photos": sum(1 for h in merged if h["hasPhoto"]),
        "without_photos": sum(1 for h in merged if not h["hasPhoto"]),
        "with_quotes": sum(1 for h in merged if h["quote"]),
        "with_birth_date": sum(1 for h in merged if h["tanggalLahir"]),
        "unmatched_csv_names": unmatched_csv_names,
        "unmatched_pdf_entries": unmatched_pdf_info,
        "low_score_matches": [
            {"nama": merged[c_idx]["nama"], "score": sc, "matched_line": ml}
            for c_idx, (p_idx, sc, ml) in matched_csv.items()
            if sc < 0.72
        ],
    }
    with open(DATA_OUT_DIR / "extraction_report.json", "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)

    print("DONE!")
    print(f"With photos: {report['with_photos']}, Without photos: {report['without_photos']}")
    print(f"With quotes: {report['with_quotes']}, With birth dates: {report['with_birth_date']}")
    print(f"Unmatched PDF entries: {len(unmatched_pdf_info)}")
    if unmatched_pdf_info:
        print("Unmatched PDF sample:", unmatched_pdf_info[:5])
    if report["low_score_matches"]:
        print("Low score matches:", report["low_score_matches"][:10])


if __name__ == "__main__":
    main()
