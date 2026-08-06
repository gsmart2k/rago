"use client";

import { useState } from "react";
import { X } from "lucide-react";

export function TagInput({
  values,
  onChange,
  placeholder,
}: {
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const trimmed = draft.trim();
    if (trimmed && !values.includes(trimmed)) onChange([...values, trimmed]);
    setDraft("");
  };

  return (
    <div className="border border-ink/10 rounded-md px-2 py-2 bg-surface flex flex-wrap gap-1.5">
      {values.map((v) => (
        <span key={v} className="flex items-center gap-1 bg-ink/5 text-xs text-ink px-2 py-1 rounded">
          {v}
          <button type="button" onClick={() => onChange(values.filter((x) => x !== v))}>
            <X className="h-3 w-3 text-gray-soft hover:text-ink" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          }
        }}
        onBlur={add}
        placeholder={values.length === 0 ? placeholder : ""}
        className="flex-1 min-w-[100px] bg-transparent text-sm text-ink placeholder:text-gray-soft/60 focus:outline-none py-1"
      />
    </div>
  );
}

export function PillSelect({
  options,
  values,
  onChange,
  multi = true,
}: {
  options: string[];
  values: string[];
  onChange: (values: string[]) => void;
  multi?: boolean;
}) {
  const toggle = (opt: string) => {
    if (multi) {
      onChange(values.includes(opt) ? values.filter((v) => v !== opt) : [...values, opt]);
    } else {
      onChange([opt]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = values.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => toggle(opt)}
            className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
              active ? "border-gold bg-gold/10 text-gold" : "border-ink/15 text-gray-soft hover:text-ink hover:border-ink/30"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
