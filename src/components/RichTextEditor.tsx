"use client";

import { useEffect, useRef } from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Eraser,
  Italic,
  List,
  ListOrdered,
  Underline,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeightClass?: string;
}

function normalizeInitialHtml(raw: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  // If already contains HTML tags, keep as is
  if (/<(p|div|br|b|strong|i|em|u|ul|ol|li|span|font|h[1-6]|blockquote)\b/i.test(trimmed)) {
    return trimmed;
  }
  // Convert legacy plain text paragraphs into <p> tags
  return trimmed
    .split(/\n\n+/)
    .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Tulis kisah atau artikel di sini...",
  minHeightClass = "min-h-[220px]",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastExternalValue = useRef<string>("");

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    // Sync only when external value changes (e.g. opening a different hero/article)
    if (value !== lastExternalValue.current && value !== el.innerHTML) {
      el.innerHTML = normalizeInitialHtml(value);
      lastExternalValue.current = value;
    }
  }, [value]);

  const exec = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    try {
      document.execCommand("styleWithCSS", false, "true");
    } catch {
      // ignore if unsupported
    }
    document.execCommand(command, false, commandValue);
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      lastExternalValue.current = html;
      onChange(html);
    }
  };

  const handleInput = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    lastExternalValue.current = html;
    onChange(html);
  };

  const btnClass =
    "p-1.5 rounded-lg border border-transparent hover:bg-white hover:border-neutral-300 text-neutral-700 hover:text-[#141715] transition-colors";

  return (
    <div className="rounded-xl border border-neutral-300 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-joy-blue/40 focus-within:border-joy-blue">
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 bg-[#F6F7F5] border-b border-neutral-200">
        {/* Font Family */}
        <select
          aria-label="Pilih Jenis Font"
          defaultValue=""
          onChange={(e) => {
            if (e.target.value) exec("fontName", e.target.value);
            e.target.value = "";
          }}
          className="h-8 px-2 text-xs font-semibold rounded-lg border border-neutral-300 bg-white text-neutral-800 outline-none"
        >
          <option value="" disabled>
            Pilih Font
          </option>
          <option value="Nunito, sans-serif">Nunito (Default)</option>
          <option value="Fredoka, sans-serif">Fredoka (Ceria)</option>
          <option value="Georgia, serif">Georgia (Klasik)</option>
          <option value="Times New Roman, serif">Times New Roman</option>
          <option value="Courier New, monospace">Courier (Mesin Ketik)</option>
        </select>

        {/* Font Size */}
        <select
          aria-label="Pilih Ukuran Tulisan"
          defaultValue=""
          onChange={(e) => {
            if (e.target.value) exec("fontSize", e.target.value);
            e.target.value = "";
          }}
          className="h-8 px-2 text-xs font-semibold rounded-lg border border-neutral-300 bg-white text-neutral-800 outline-none"
        >
          <option value="" disabled>
            Ukuran
          </option>
          <option value="2">Kecil</option>
          <option value="3">Normal</option>
          <option value="4">Agak Besar</option>
          <option value="5">Besar</option>
          <option value="6">Judul</option>
        </select>

        <span className="w-px h-5 bg-neutral-300 mx-1" />

        {/* Bold, Italic, Underline */}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("bold")}
          title="Tebal (Bold)"
          className={btnClass}
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("italic")}
          title="Miring (Italic)"
          className={btnClass}
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("underline")}
          title="Garis Bawah (Underline)"
          className={btnClass}
        >
          <Underline className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-neutral-300 mx-1" />

        {/* Alignment */}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("justifyLeft")}
          title="Rata Kiri"
          className={btnClass}
        >
          <AlignLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("justifyCenter")}
          title="Rata Tengah"
          className={btnClass}
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("justifyRight")}
          title="Rata Kanan"
          className={btnClass}
        >
          <AlignRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("justifyFull")}
          title="Rata Kiri-Kanan (Justify)"
          className={btnClass}
        >
          <AlignJustify className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-neutral-300 mx-1" />

        {/* Lists */}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("insertUnorderedList")}
          title="Daftar Poin (Bullet)"
          className={btnClass}
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("insertOrderedList")}
          title="Daftar Angka"
          className={btnClass}
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-neutral-300 mx-1" />

        {/* Clear Format */}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("removeFormat")}
          title="Bersihkan Format Teks"
          className={btnClass}
        >
          <Eraser className="w-4 h-4" />
        </button>
      </div>

      {/* Editable Rich Text Area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        data-placeholder={placeholder}
        className={`w-full px-4 py-3 text-sm text-[#141715] leading-relaxed outline-none prose-rich ${minHeightClass}`}
      />
    </div>
  );
}
