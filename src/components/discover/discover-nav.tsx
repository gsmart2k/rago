import { LuxuryButton } from "@/components/ui/luxury-button";

interface DiscoverNavProps {
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  showBack?: boolean;
}

export function DiscoverNav({
  onBack,
  onNext,
  nextLabel = "Continue",
  nextDisabled,
  showBack = true,
}: DiscoverNavProps) {
  return (
    <div className="mt-16 flex items-center justify-between">
      {showBack ? (
        <button
          type="button"
          onClick={onBack}
          className="text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors duration-300"
        >
          &larr; Back
        </button>
      ) : (
        <span />
      )}
      <LuxuryButton type="button" onClick={onNext} disabled={nextDisabled} size="md">
        {nextLabel}
      </LuxuryButton>
    </div>
  );
}
