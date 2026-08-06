import { cn } from "@/lib/utils";

type Tone = "neutral" | "success" | "warning" | "danger" | "info";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-ink/10 text-gray-soft",
  success: "bg-emerald-400/10 text-emerald-400",
  warning: "bg-amber-400/10 text-amber-400",
  danger: "bg-red-400/10 text-red-400",
  info: "bg-blue-400/10 text-blue-400",
};

const STATUS_TONE: Record<string, Tone> = {
  // Orders
  PENDING: "warning",
  PAID: "info",
  FULFILLED: "success",
  CANCELLED: "danger",
  REFUNDED: "neutral",
  // Products
  DRAFT: "neutral",
  PUBLISHED: "success",
  ARCHIVED: "neutral",
  // Reviews
  APPROVED: "success",
  REJECTED: "danger",
  // Stock
  IN_STOCK: "success",
  LOW_STOCK: "warning",
  OUT_OF_STOCK: "danger",
  // Import
  COMPLETED: "success",
  FAILED: "danger",
  ROLLED_BACK: "neutral",
  // Generic
  ACTIVE: "success",
  INACTIVE: "neutral",
};

interface StatusBadgeProps {
  status: string;
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const tone = STATUS_TONE[status] ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide",
        TONE_CLASSES[tone]
      )}
    >
      {label ?? status.replace(/_/g, " ")}
    </span>
  );
}
