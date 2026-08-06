import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { matchProducts } from "@/lib/matching";
import { getAllProducts, getBrand } from "@/lib/catalog/server";
import type { Occasion, OutfitInput, Style } from "@/lib/recommendation-engine";

export const runtime = "nodejs";

/**
 * User Input -> RAGO Style Rules -> Search Product Database -> AI Reasoning
 * -> Top 3 Products -> Add to Cart.
 *
 * matchProducts() (lib/matching.ts) is the single source of truth for WHICH
 * three real catalog products come back and in what order — that decision
 * is made before the model is ever called. The LLM's tool schema below has
 * no fields for product identity, price, or ranking, so it is structurally
 * incapable of substituting a different watch or reordering the results;
 * it can only write the client-facing explanation for the #1 match RAGO's
 * rules already picked.
 */

const OCCASIONS: Occasion[] = [
  "business",
  "casual",
  "formal event",
  "date night",
  "everyday luxury",
];

const STYLES: Style[] = ["minimal", "classic", "sport luxury", "vintage", "modern"];

function parseOutfitInput(body: unknown): OutfitInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;

  const shirt = typeof b.shirt === "string" ? b.shirt.trim() : "";
  const pants = typeof b.pants === "string" ? b.pants.trim() : "";
  const shoes = typeof b.shoes === "string" ? b.shoes.trim() : "";
  const occasion = typeof b.occasion === "string" ? b.occasion.toLowerCase() : "";
  const style = typeof b.style === "string" ? b.style.toLowerCase() : "";

  if (!shirt || !pants || !shoes) return null;
  if (!OCCASIONS.includes(occasion as Occasion)) return null;
  if (!STYLES.includes(style as Style)) return null;

  return { shirt, pants, shoes, occasion: occasion as Occasion, style: style as Style };
}

const SYSTEM_PROMPT = `You are RAGO's luxury watch stylist.

Your job is to explain a watch match based on:
- color harmony
- occasion
- personality
- luxury principles

Never recommend flashy combinations. Prioritize timelessness, balance, and confidence.

RAGO's style rules and product search have already picked the exact watch for this client from RAGO's real inventory — a fixed decision you cannot change. Your only job is to write the explanation a world-class in-person stylist would give for that exact piece, in RAGO's voice: warm, precise, confident, never salesy, never more than two sentences. You may nudge the match score by at most 2 points from the baseline if something in the outfit genuinely warrants it — otherwise keep it as given.`;

const REASONING_TOOL: Anthropic.Tool = {
  name: "compose_style_reasoning",
  description:
    "Write RAGO's client-facing explanation for the top watch match RAGO's style rules and product search have already finalized. Does not choose or alter which product is recommended.",
  input_schema: {
    type: "object",
    properties: {
      reason: {
        type: "string",
        description:
          "A one-to-two sentence, on-brand explanation of why this exact watch suits the client's outfit and occasion. Reference the actual colors given.",
      },
      score: {
        type: "number",
        description: "Match score percentage. Must stay within 2 points of the provided baseline.",
      },
    },
    required: ["reason", "score"],
    additionalProperties: false,
  },
  strict: true,
};

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const input = parseOutfitInput(body);
  if (!input) {
    return NextResponse.json(
      { error: "Expected { shirt, pants, shoes, occasion, style } as strings." },
      { status: 400 }
    );
  }

  // Step 1 & the anchor for every later step: RAGO's deterministic rules,
  // searched against the real product database.
  const catalog = await getAllProducts();
  const topMatches = matchProducts(input, catalog, 3);
  if (topMatches.length === 0) {
    return NextResponse.json({ error: "No in-stock products available to match." }, { status: 503 });
  }

  const toApiShape = () =>
    topMatches.map((m) => ({ productId: m.product.id, score: m.score, reason: m.reason }));

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ matches: toApiShape(), aiEnhanced: false });
  }

  try {
    const client = new Anthropic({ apiKey });
    const top = topMatches[0];
    const brand = await getBrand(top.product.brandId);

    const response = await client.messages.create(
      {
        model: "claude-opus-5",
        max_tokens: 2048,
        output_config: { effort: "low" },
        system: SYSTEM_PROMPT,
        tools: [REASONING_TOOL],
        tool_choice: { type: "tool", name: "compose_style_reasoning" },
        messages: [
          {
            role: "user",
            content: JSON.stringify({
              outfit: input,
              ragoDecision: {
                product: top.product.name,
                brand: brand?.name,
                case: top.product.metal,
                dial: top.product.dialColor,
                strap: `${top.product.strapColor} ${top.product.strapType}`,
                baselineScore: top.score,
                ruleBasedReason: top.reason,
              },
            }),
          },
        ],
      },
      { timeout: 8000 }
    );

    if (response.stop_reason === "refusal") {
      return NextResponse.json({ matches: toApiShape(), aiEnhanced: false });
    }

    const toolUse = response.content.find(
      (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
    );

    if (!toolUse || typeof toolUse.input !== "object" || toolUse.input === null) {
      return NextResponse.json({ matches: toApiShape(), aiEnhanced: false });
    }

    const aiInput = toolUse.input as { reason?: unknown; score?: unknown };
    const reason =
      typeof aiInput.reason === "string" && aiInput.reason.trim()
        ? aiInput.reason.trim()
        : top.reason;

    // Guardrail: the model may only nudge the score a couple points either
    // way from the rules baseline — never invent a wildly different number.
    const proposedScore = typeof aiInput.score === "number" ? aiInput.score : top.score;
    const score = Math.max(
      60,
      Math.min(98, Math.round(clamp(proposedScore, top.score - 2, top.score + 2)))
    );

    const matches = [
      { productId: top.product.id, score, reason },
      ...topMatches.slice(1).map((m) => ({ productId: m.product.id, score: m.score, reason: m.reason })),
    ];

    return NextResponse.json({ matches, aiEnhanced: true });
  } catch {
    // Any AI failure (auth, rate limit, network, timeout) degrades to the
    // rules-only matches rather than breaking the request.
    return NextResponse.json({ matches: toApiShape(), aiEnhanced: false });
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
