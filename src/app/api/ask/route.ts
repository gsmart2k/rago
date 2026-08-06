import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { priceLabel } from "@/lib/catalog";
import { getBrand, getProductBySlug } from "@/lib/catalog/server";

export const runtime = "nodejs";

/**
 * "Ask RAGO AI About This Watch" — a product-page Q&A concierge.
 *
 * Grounded strictly in the catalog record for the product being viewed
 * (plus general watch/menswear knowledge for things like fit or comparisons
 * to other brands). The system prompt explicitly forbids sending the
 * customer anywhere off RAGO — the whole point is to keep them shopping
 * here instead of opening a new tab to research.
 */

interface AskRequestBody {
  slug?: unknown;
  question?: unknown;
}

function parseBody(body: unknown): { slug: string; question: string } | null {
  if (!body || typeof body !== "object") return null;
  const b = body as AskRequestBody;
  const slug = typeof b.slug === "string" ? b.slug.trim() : "";
  const question = typeof b.question === "string" ? b.question.trim() : "";
  if (!slug || !question) return null;
  if (question.length > 800) return null;
  return { slug, question };
}

function systemPromptFor(productJson: string): string {
  return `You are RAGO's in-store AI concierge, answering a customer's question about one specific watch while they're on its product page.

Ground every answer in this exact product record — never invent specs, prices, or availability that aren't here:
${productJson}

Rules:
- You may draw on general watch and menswear knowledge (fit, care, how a piece pairs with clothing, how it compares to watches from other brands) to answer well, but the product facts (price, materials, movement, size, stock) must come only from the record above.
- Never tell the customer to buy elsewhere, check another retailer, or visit another website. If they ask to compare against another brand, answer honestly and briefly, then bring it back to why this RAGO piece holds up.
- Keep answers to 2-4 sentences, warm and precise, never salesy or over-eager.
- If the record doesn't contain what's needed to answer (e.g. exact wrist-fit guarantee), say so plainly rather than guessing, and offer the closest fact you do have (e.g. case size and lug-to-lug feel).`;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = parseBody(body);
  if (!parsed) {
    return NextResponse.json(
      { error: "Expected { slug, question } as non-empty strings (question under 800 chars)." },
      { status: 400 }
    );
  }

  const product = await getProductBySlug(parsed.slug);
  if (!product) {
    return NextResponse.json({ error: "Unknown product." }, { status: 404 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      answer:
        "RAGO's AI concierge isn't configured on this deployment yet — but here's what's on file: " +
        `${product.name} is ${priceLabel(product.pricing.amount)}, ${product.caseSize}, ${product.metal} case with a ${product.dialColor.toLowerCase()} dial.`,
      aiEnhanced: false,
    });
  }

  const brand = await getBrand(product.brandId);
  const productJson = JSON.stringify({
    name: product.name,
    brand: brand?.name,
    price: priceLabel(product.pricing.amount),
    caseMaterial: product.caseMaterial,
    caseSize: product.caseSize,
    metal: product.metal,
    dialColor: product.dialColor,
    strap: `${product.strapColor} ${product.strapType}`,
    movement: product.movement,
    waterResistance: product.waterResistance,
    personality: product.personality,
    perfectFor: product.perfectFor,
    inStock: product.inventory.inStock,
    description: product.description,
    craftsmanship: product.craftsmanship,
    materials: product.materials,
  });

  try {
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create(
      {
        model: "claude-opus-5",
        max_tokens: 1024,
        output_config: { effort: "low" },
        system: systemPromptFor(productJson),
        messages: [{ role: "user", content: parsed.question }],
      },
      { timeout: 8000 }
    );

    if (response.stop_reason === "refusal") {
      return NextResponse.json({
        answer: "I'd rather not speculate on that one — happy to help with anything about this piece's fit, materials, or how it wears.",
        aiEnhanced: false,
      });
    }

    const textBlock = response.content.find(
      (block): block is Anthropic.TextBlock => block.type === "text"
    );
    const answer = textBlock?.text?.trim();

    if (!answer) {
      return NextResponse.json({
        answer: "I couldn't put together an answer for that — try rephrasing, or ask about fit, materials, or how it pairs with an outfit.",
        aiEnhanced: false,
      });
    }

    return NextResponse.json({ answer, aiEnhanced: true });
  } catch {
    return NextResponse.json({
      answer: "RAGO's AI concierge is unavailable right now. Please try again in a moment.",
      aiEnhanced: false,
    });
  }
}
