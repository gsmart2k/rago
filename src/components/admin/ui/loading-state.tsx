export function LoadingRows({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="divide-y divide-ink/5">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4 px-4 py-4">
          {Array.from({ length: cols }).map((__, c) => (
            <div
              key={c}
              className="h-3 rounded bg-ink/5 animate-pulse"
              style={{ width: c === 0 ? "28%" : `${60 / cols}%` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function LoadingCard() {
  return <div className="h-24 rounded-lg bg-ink/5 animate-pulse" />;
}
