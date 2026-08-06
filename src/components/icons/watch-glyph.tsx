import { cn } from "@/lib/utils";

interface WatchGlyphProps {
  className?: string;
  strokeColor?: string;
}

// Rounded to avoid last-bit floating-point drift between server and client
// trig results, which otherwise produces SSR/hydration mismatches.
const round = (n: number) => Math.round(n * 100) / 100;

/**
 * A minimal abstract watch-face illustration rendered in line art.
 * Used in place of product photography until physical pieces exist.
 */
export function WatchGlyph({ className, strokeColor = "#C6A15B" }: WatchGlyphProps) {
  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      className={cn("w-full h-full", className)}
      aria-hidden
    >
      <circle cx="200" cy="200" r="140" stroke={strokeColor} strokeWidth="1" opacity="0.9" />
      <circle cx="200" cy="200" r="120" stroke={strokeColor} strokeWidth="0.5" opacity="0.4" />
      <circle cx="200" cy="200" r="2.5" fill={strokeColor} />

      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const r1 = i % 3 === 0 ? 128 : 134;
        const x1 = round(200 + Math.cos(angle) * r1);
        const y1 = round(200 + Math.sin(angle) * r1);
        const x2 = round(200 + Math.cos(angle) * 140);
        const y2 = round(200 + Math.sin(angle) * 140);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={strokeColor}
            strokeWidth={i % 3 === 0 ? 1.2 : 0.6}
            opacity={i % 3 === 0 ? 0.9 : 0.5}
          />
        );
      })}

      {/* hour hand */}
      <line
        x1="200"
        y1="200"
        x2="160"
        y2="150"
        stroke={strokeColor}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* minute hand */}
      <line
        x1="200"
        y1="200"
        x2="255"
        y2="120"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      <circle cx="200" cy="200" r="170" stroke={strokeColor} strokeWidth="0.5" opacity="0.15" />
    </svg>
  );
}
