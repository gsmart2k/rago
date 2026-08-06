"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ProgressIndicator } from "@/components/ui/progress-indicator";
import { StyleCard } from "@/components/ui/style-card";
import { ColorSwatch } from "@/components/ui/color-swatch";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { DiscoverNav } from "@/components/discover/discover-nav";
import { LoadingSequence } from "@/components/discover/loading-sequence";
import { OCCASIONS, OUTFIT_COLORS, STYLE_PREFERENCES } from "@/lib/mock-data";
import {
  analyzeOutfit,
  EMPTY_ANSWERS,
  generateMatches,
  saveMatchSession,
  saveStyleAnswers,
} from "@/lib/ai";
import type { ProductMatch } from "@/lib/matching";
import type { StyleAnswers } from "@/lib/types";

const STEP_LABELS = ["Occasion", "Outfit", "Style", "Upload"];
const TOTAL_STEPS = STEP_LABELS.length;

const variants = {
  enter: { opacity: 0, x: 24 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -24 },
};

type GarmentKey = "shirt" | "pants" | "shoes";

export default function AIWatchFinderPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<StyleAnswers>(EMPTY_ANSWERS);
  const [loading, setLoading] = useState(false);
  const resultPromiseRef = useRef<Promise<{
    analyzed: StyleAnswers;
    matches: ProductMatch[];
  }> | null>(null);

  const goNext = useCallback(() => setStep((s) => Math.min(TOTAL_STEPS, s + 1)), []);
  const goBack = useCallback(() => setStep((s) => Math.max(1, s - 1)), []);

  const setGarmentColor = (garment: GarmentKey, colorName: string) => {
    setAnswers((prev) => ({ ...prev, [garment]: colorName }));
  };

  // Kicks off the search in parallel with the loading animation so the
  // visual sequence never outpaces (or is cut short by) the "AI" work.
  const startReveal = () => {
    resultPromiseRef.current = (async () => {
      const analyzed = await analyzeOutfit(answers);
      const matches = await generateMatches(analyzed);
      return { analyzed, matches };
    })();
    setLoading(true);
  };

  const handleLoadingComplete = async () => {
    const result = await resultPromiseRef.current;
    if (!result) return;
    saveStyleAnswers(result.analyzed);
    saveMatchSession(result.analyzed, result.matches);
    router.push("/ai-watch-finder/results");
  };

  const canContinue = () => {
    switch (step) {
      case 1:
        return !!answers.occasion;
      case 2:
        return !!answers.shirt && !!answers.pants && !!answers.shoes;
      case 3:
        return !!answers.style;
      default:
        return true;
    }
  };

  if (loading) {
    return <LoadingSequence onComplete={handleLoadingComplete} />;
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <header className="px-6 sm:px-8 lg:px-12 pt-8">
        <div className="mx-auto max-w-2xl flex items-center justify-between">
          <Link
            href="/"
            className="font-serif text-xl tracking-luxury text-ink hover:text-gold transition-colors"
          >
            RAGO
          </Link>
          <Link
            href="/"
            className="text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors"
          >
            Exit
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center px-6 sm:px-8 lg:px-12 py-16">
        <div className="mx-auto w-full max-w-2xl">
          <ProgressIndicator step={step} total={TOTAL_STEPS} label={STEP_LABELS[step - 1]} />

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mt-16"
            >
              {step === 1 && (
                <div>
                  <h1 className="font-serif text-3xl sm:text-4xl text-ink mb-10 text-balance">
                    What are you wearing today?
                  </h1>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {OCCASIONS.map((occasion, i) => (
                      <StyleCard
                        key={occasion}
                        label={occasion}
                        selected={answers.occasion === occasion}
                        onClick={() => setAnswers((p) => ({ ...p, occasion }))}
                        index={i}
                      />
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h1 className="font-serif text-3xl sm:text-4xl text-ink mb-3 text-balance">
                    Describe your outfit.
                  </h1>
                  <p className="text-sm text-gray-soft mb-10">
                    RAGO reads shoe leather, shirt tone, and trouser color to decide the watch.
                  </p>

                  {(
                    [
                      { key: "shirt" as GarmentKey, label: "Shirt" },
                      { key: "pants" as GarmentKey, label: "Pants" },
                      { key: "shoes" as GarmentKey, label: "Shoes" },
                    ]
                  ).map((garment) => (
                    <div key={garment.key} className="mb-8">
                      <span className="text-[11px] uppercase tracking-luxury text-gold">
                        {garment.label}
                      </span>
                      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-6">
                        {OUTFIT_COLORS.map((color, i) => (
                          <ColorSwatch
                            key={color.id}
                            color={color}
                            selected={answers[garment.key] === color.name}
                            onClick={() => setGarmentColor(garment.key, color.name)}
                            index={i}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {step === 3 && (
                <div>
                  <h1 className="font-serif text-3xl sm:text-4xl text-ink mb-10 text-balance">
                    What is your preferred style?
                  </h1>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {STYLE_PREFERENCES.map((style, i) => (
                      <StyleCard
                        key={style}
                        label={style}
                        selected={answers.style === style}
                        onClick={() => setAnswers((p) => ({ ...p, style }))}
                        index={i}
                      />
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <h1 className="font-serif text-3xl sm:text-4xl text-ink mb-3 text-balance">
                    Upload your outfit.
                  </h1>
                  <p className="text-sm text-gray-soft mb-10">
                    Optional — helps RAGO refine your match.
                  </p>
                  <ImageDropzone
                    value={answers.imageDataUrl}
                    onChange={(imageDataUrl) =>
                      setAnswers((p) => ({ ...p, imageDataUrl }))
                    }
                    className="max-w-md mx-auto"
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <DiscoverNav
            showBack={step > 1}
            onBack={goBack}
            onNext={step === TOTAL_STEPS ? startReveal : goNext}
            nextDisabled={!canContinue()}
            nextLabel={step === TOTAL_STEPS ? "Reveal My Match" : "Continue"}
          />
        </div>
      </main>
    </div>
  );
}
