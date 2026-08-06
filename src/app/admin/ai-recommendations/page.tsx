import { Sparkles } from "lucide-react";
import { StatsCard } from "@/components/admin/ui/stats-card";

export const metadata = { title: "AI Recommendations — RAGO Admin" };

// Mock analytics — the AI Watch Finder doesn't log per-session telemetry yet;
// this is placeholder data shaped like what that pipeline will eventually feed.
const MOST_RECOMMENDED = [
  { label: "The Sovereign", value: 312 },
  { label: "The Architect", value: 248 },
  { label: "Verendal Méridien", value: 190 },
  { label: "Course Noir Vitesse", value: 164 },
  { label: "The Statesman", value: 141 },
];

const MOST_SELECTED_BRANDS = [
  { label: "RAGO Atelier", value: 58 },
  { label: "Verendal", value: 21 },
  { label: "Course Noir", value: 14 },
  { label: "Lindqvist & Marchand", value: 7 },
];

const MOST_SELECTED_COLORS = [
  { label: "Navy", value: 27 },
  { label: "White", value: 22 },
  { label: "Charcoal", value: 19 },
  { label: "Brown", value: 15 },
  { label: "Black", value: 12 },
];

const MOST_POPULAR_STYLES = [
  { label: "Classic", value: 34 },
  { label: "Minimal", value: 26 },
  { label: "Sport Luxury", value: 20 },
  { label: "Modern", value: 13 },
  { label: "Vintage", value: 7 },
];

const MOST_COMMON_BUDGET = [
  { label: "$1,500 – $2,500", value: 41 },
  { label: "Under $1,500", value: 24 },
  { label: "$2,500 – $3,500", value: 22 },
  { label: "Over $3,500", value: 13 },
];

export default function AdminAiRecommendationsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl text-ink">AI Watch Finder Analytics</h1>
        <p className="text-sm text-gray-soft mt-1">
          Placeholder analytics — session-level tracking isn&rsquo;t wired up to the recommendation engine yet.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatsCard label="Sessions (30d)" value="482" icon={Sparkles} />
        <StatsCard label="Recommendation Success Rate" value="87%" icon={Sparkles} />
        <StatsCard label="Add-to-Cart After Match" value="34%" icon={Sparkles} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <BarPanel title="Most Recommended Products" data={MOST_RECOMMENDED} />
        <BarPanel title="Most Selected Brands" data={MOST_SELECTED_BRANDS} />
        <BarPanel title="Most Selected Colors" data={MOST_SELECTED_COLORS} />
        <BarPanel title="Most Popular Styles" data={MOST_POPULAR_STYLES} />
        <BarPanel title="Most Common Budget Range" data={MOST_COMMON_BUDGET} />
      </div>
    </div>
  );
}

function BarPanel({ title, data }: { title: string; data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div className="border border-ink/10 rounded-lg bg-obsidian-soft p-5">
      <h2 className="text-sm font-medium text-ink mb-4">{title}</h2>
      <div className="space-y-3">
        {data.map((d) => (
          <div key={d.label}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-soft">{d.label}</span>
              <span className="text-ink">{d.value}</span>
            </div>
            <div className="h-1.5 rounded-full bg-ink/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gold"
                style={{ width: `${Math.max(4, (d.value / max) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
