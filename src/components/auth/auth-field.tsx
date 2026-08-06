interface AuthFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
}

export function AuthField({ label, value, onChange, type = "text", autoComplete }: AuthFieldProps) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-luxury text-gray-soft block mb-2">{label}</span>
      <input
        type={type}
        value={value}
        autoComplete={autoComplete}
        required
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent border border-ink/15 px-4 py-3 text-sm text-ink placeholder:text-gray-soft/50 focus:outline-none focus:border-gold/60"
      />
    </label>
  );
}
