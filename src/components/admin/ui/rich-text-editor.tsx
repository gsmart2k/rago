"use client";

import { useRef } from "react";
import { Bold, Italic, List, Link as LinkIcon } from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

/** Minimal contentEditable WYSIWYG — no external editor dependency. */
export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null);

  const exec = (command: string, arg?: string) => {
    document.execCommand(command, false, arg);
    ref.current?.focus();
    if (ref.current) onChange(ref.current.innerHTML);
  };

  return (
    <div className="border border-ink/10 rounded-md overflow-hidden">
      <div className="flex items-center gap-1 border-b border-ink/10 bg-surface px-2 py-1.5">
        <ToolbarButton onClick={() => exec("bold")} icon={Bold} label="Bold" />
        <ToolbarButton onClick={() => exec("italic")} icon={Italic} label="Italic" />
        <ToolbarButton onClick={() => exec("insertUnorderedList")} icon={List} label="Bulleted list" />
        <ToolbarButton
          onClick={() => {
            const url = window.prompt("Link URL");
            if (url) exec("createLink", url);
          }}
          icon={LinkIcon}
          label="Insert link"
        />
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={() => ref.current && onChange(ref.current.innerHTML)}
        dangerouslySetInnerHTML={{ __html: value }}
        data-placeholder={placeholder}
        className="min-h-[140px] px-3 py-2 text-sm text-ink focus:outline-none [&:empty]:before:content-[attr(data-placeholder)] [&:empty]:before:text-gray-soft/50"
      />
    </div>
  );
}

function ToolbarButton({
  onClick,
  icon: Icon,
  label,
}: {
  onClick: () => void;
  icon: typeof Bold;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className="p-1.5 rounded text-gray-soft hover:text-ink hover:bg-ink/5 transition-colors"
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}
