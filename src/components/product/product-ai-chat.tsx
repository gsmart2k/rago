"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { Product } from "@/lib/catalog/types";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const SUGGESTIONS = [
  "Will this suit a navy suit?",
  "Is this good for a wedding?",
  "How does it compare to other brands?",
];

export function ProductAIChat({ product, onClose }: { product: Product; onClose: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: product.slug, question: trimmed }),
      });
      const data = await response.json();
      const answer =
        typeof data.answer === "string" && data.answer.trim()
          ? data.answer.trim()
          : "Something went wrong on my end — try asking again.";
      setMessages((prev) => [...prev, { role: "assistant", text: answer }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "RAGO's AI concierge is unavailable right now. Please try again shortly." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-obsidian/80 backdrop-blur-sm px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg bg-obsidian-soft border border-ink/15 max-h-[85vh] flex flex-col"
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          <div>
            <span className="text-[10px] uppercase tracking-luxury text-gold">RAGO Concierge</span>
            <h2 className="font-serif text-lg text-ink">Ask about {product.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-soft hover:text-ink transition-colors text-xl leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          {messages.length === 0 && (
            <div className="space-y-3">
              <p className="text-sm text-gray-soft">
                Ask anything about fit, materials, occasions, or how it compares to other watches.
              </p>
              <div className="flex flex-col gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(s)}
                    className="text-left text-xs text-gold border border-gold/30 px-4 py-2.5 hover:bg-gold hover:text-obsidian transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={m.role === "user" ? "text-right" : "text-left"}
            >
              <span
                className={
                  m.role === "user"
                    ? "inline-block max-w-[85%] bg-gold text-obsidian text-sm px-4 py-2.5"
                    : "inline-block max-w-[85%] bg-ink/5 text-ink text-sm px-4 py-2.5 leading-relaxed"
                }
              >
                {m.text}
              </span>
            </div>
          ))}

          {loading && (
            <div className="text-left">
              <span className="inline-block bg-ink/5 text-gray-soft text-sm px-4 py-2.5">
                Thinking…
              </span>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="border-t border-ink/10 p-4 flex gap-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about this watch…"
            className="flex-1 bg-transparent border border-ink/15 px-4 py-3 text-sm text-ink placeholder:text-gray-soft focus:outline-none focus:border-gold/60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="text-[11px] uppercase tracking-luxury text-obsidian bg-gold px-5 hover:bg-champagne transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            Ask
          </button>
        </form>
      </motion.div>
    </div>
  );
}
