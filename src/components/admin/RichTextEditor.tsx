"use client";

import { useEffect, useRef } from "react";
import {
  Bold,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Matnni bu yerga yozing...",
  minHeight = 200,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (value || "")) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const insertLink = () => {
    const url = window.prompt("Havola (URL) kiriting (https://...):");
    if (url && (url.startsWith("https://") || url.startsWith("http://") || url.startsWith("/"))) {
      exec("createLink", url);
    }
  };

  const insertImage = () => {
    const url = window.prompt("Rasm manzili (URL) kiriting:");
    if (url && (url.startsWith("https://") || url.startsWith("http://") || url.startsWith("/"))) {
      exec("insertImage", url);
    }
  };

  const tools = [
    { icon: Heading2, label: "H2", onClick: () => exec("formatBlock", "H2") },
    { icon: Heading3, label: "H3", onClick: () => exec("formatBlock", "H3") },
    { icon: Bold, label: "Qalin", onClick: () => exec("bold") },
    { icon: Italic, label: "Kursiv", onClick: () => exec("italic") },
    { icon: List, label: "Ro‘yxat", onClick: () => exec("insertUnorderedList") },
    { icon: ListOrdered, label: "Raqamli", onClick: () => exec("insertOrderedList") },
    { icon: Quote, label: "Iqtibos", onClick: () => exec("formatBlock", "BLOCKQUOTE") },
    { icon: Link2, label: "Havola", onClick: insertLink },
    { icon: ImageIcon, label: "Rasm", onClick: insertImage },
    { icon: Minus, label: "Chiziq", onClick: () => exec("insertHorizontalRule") },
  ];

  return (
    <div className="rounded-xl border border-white/12 bg-[#0b0b0e] overflow-hidden focus-within:border-[#c9a24b]/60 transition">
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-white/[0.08] bg-[#121217]">
        {tools.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.label}
              type="button"
              title={t.label}
              onClick={t.onClick}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-[#c9c4b8] hover:bg-[#c9a24b]/15 hover:text-[#e6cb85] transition cursor-pointer"
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        data-placeholder={placeholder}
        style={{ minHeight }}
        className="prose-gold p-4 text-sm sm:text-base outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-[#66625a]"
      />
    </div>
  );
}
