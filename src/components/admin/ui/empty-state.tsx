import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6">
      <div className="h-12 w-12 rounded-full bg-ink/5 flex items-center justify-center mb-4">
        <Icon className="h-5 w-5 text-gray-soft" strokeWidth={1.5} />
      </div>
      <p className="text-sm text-ink">{title}</p>
      {description && <p className="mt-1 text-xs text-gray-soft max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
