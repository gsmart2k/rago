import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  href?: string;
  tone?: "default" | "warning" | "danger";
}

const TONE_ICON: Record<NonNullable<StatsCardProps["tone"]>, string> = {
  default: "text-gold bg-gold/10",
  warning: "text-amber-400 bg-amber-400/10",
  danger: "text-red-400 bg-red-400/10",
};

export function StatsCard({ label, value, icon: Icon, href, tone = "default" }: StatsCardProps) {
  const content = (
    <div className="border border-ink/10 rounded-lg bg-obsidian-soft p-5 flex items-center justify-between hover:border-ink/20 transition-colors">
      <div>
        <p className="text-xs text-gray-soft">{label}</p>
        <p className="mt-2 text-2xl font-medium text-ink">{value}</p>
      </div>
      <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center shrink-0", TONE_ICON[tone])}>
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {content}
      </Link>
    );
  }
  return content;
}
