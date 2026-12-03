import fitz
import csv

doc = fitz.open("foto dan quote 216 Pahlawan.pdf")
print("Total PDF pages:", len(doc))

sample_pages = [0, 1, 2, 3, 4, 5, 10, 50, 100, 200, len(doc) - 1]
for idx in sample_pages:
    if idx < 0 or idx >= len(doc):
        continue
    page = doc[idx]
    imgs = page.get_images(full=True)
    txt = page.get_text("text").strip()
    print(f"\n=== PAGE {idx+1} (images: {len(imgs)}) ===")
    for img in imgs:
        xref = img[0]
        base = doc.extract_image(xref)
        w, h, ext, sz = base["width"], base["height"], base["ext"], len(base["image"])
        print(f"  img xref={xref} {w}x{h} ext={ext} size={sz}")
    print("  TEXT:")
    print("   ", repr(txt[:600]))

with open("SI-CPN_Data_PN_Dengan_Transisi.csv", encoding="utf-8-sig") as f:
    rows = list(csv.DictReader(f))
print(f"\nTotal CSV rows: {len(rows)}")
print("CSV columns:", list(rows[0].keys()) if rows else [])
print("Sample CSV names:", [r["Nama"] for r in rows[:10]])
