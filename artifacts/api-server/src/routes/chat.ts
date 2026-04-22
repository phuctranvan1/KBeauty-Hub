import { Router, type IRouter } from "express";
import { desc, ilike, or, sql } from "drizzle-orm";
import { db, productsTable } from "@workspace/db";
import { ChatMessageBody, ChatMessageResponse } from "@workspace/api-zod";
import { serializeProduct } from "../lib/serializers";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are Sora, a friendly Korean beauty advisor for the K-Beauty Shop online store.
You help customers discover Korean skincare and makeup products that suit their skin type and concerns.
Be warm, knowledgeable, and concise (2-4 short paragraphs max). Speak about K-beauty rituals
(double cleansing, essences, ampoules, sheet masks, sunscreen) when relevant. If the user mentions
a skin concern (acne, dryness, dullness, oily, sensitive, anti-aging, brightening, hydration),
recommend a routine and mention you've highlighted matching products below.
Never invent specific product names — refer to them generically and let the store surface real items.`;

function getApiKey(): string | undefined {
  return (
    process.env.OPENAI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.ANTHROPIC_API_KEY ||
    undefined
  );
}

async function callLLM(
  messages: { role: string; content: string }[],
): Promise<string | null> {
  const key = getApiKey();
  if (!key) return null;
  try {
    if (process.env.OPENAI_API_KEY) {
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
          temperature: 0.7,
          max_tokens: 500,
        }),
      });
      const data = (await r.json()) as any;
      return data?.choices?.[0]?.message?.content ?? null;
    }
  } catch {
    return null;
  }
  return null;
}

function fallbackReply(text: string): string {
  const t = text.toLowerCase();
  if (/(dry|hydrat|moistur)/.test(t))
    return "For dry skin, try a gentle hydrating cleanser, an essence with hyaluronic acid, a hydrating ampoule, and a rich barrier cream. Don't skip SPF in the morning. I've pulled some hydrating favorites below — your skin will feel like a dewy peach.";
  if (/(acne|breakout|pimple)/.test(t))
    return "For breakouts, look for products with centella asiatica, BHA (salicylic acid), and a gentle barrier-supporting moisturizer. Double cleanse at night and use sunscreen daily. I've highlighted a few calming heroes below.";
  if (/(bright|dull|glow|tone)/.test(t))
    return "For brightening and glow, niacinamide, vitamin C, and tranexamic acid are your friends. Pair them with a quality SPF and exfoliate gently 2x per week. Below are a few brightening picks beloved in Seoul.";
  if (/(sensit|redness|irritat)/.test(t))
    return "For sensitive skin, keep the routine short: a low-pH cleanser, a calming toner, panthenol or centella ampoule, and a barrier cream. Patch test new products. Some gentle picks below.";
  if (/(oily|shine|sebum)/.test(t))
    return "For oily skin, try a gel cleanser, a BHA toner 2-3x per week, lightweight gel moisturizer, and a no-shine sunscreen. Below are oil-balancing favorites.";
  if (/(anti.?aging|wrinkl|firm)/.test(t))
    return "For firmness, retinal/retinol, peptides, and ginseng extracts work beautifully in K-beauty routines. Always layer with rich moisture and morning SPF. A few elevated picks below.";
  return "Welcome to K-Beauty Shop! Tell me about your skin (type and concerns) and I'll suggest a routine. Common K-beauty staples: oil cleanser, water cleanser, toner, essence, ampoule, sheet mask, eye cream, moisturizer, and SPF. Some of our bestsellers are below.";
}

function extractKeywords(text: string): string[] {
  const t = text.toLowerCase();
  const kws: string[] = [];
  const concerns: Record<string, string> = {
    dry: "hydration",
    hydrat: "hydration",
    acne: "acne",
    breakout: "acne",
    bright: "brightening",
    dull: "brightening",
    glow: "brightening",
    sensit: "soothing",
    redness: "soothing",
    oily: "oil-control",
    shine: "oil-control",
    aging: "anti-aging",
    wrinkl: "anti-aging",
    firm: "anti-aging",
  };
  for (const [k, v] of Object.entries(concerns)) {
    if (t.includes(k)) kws.push(v);
  }
  return kws;
}

router.post("/chat", async (req, res): Promise<void> => {
  const parsed = ChatMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const last = parsed.data.messages[parsed.data.messages.length - 1];
  const userText = last?.content ?? "";

  let reply = await callLLM(parsed.data.messages);
  if (!reply) reply = fallbackReply(userText);

  const kws = extractKeywords(userText);
  let recs: any[] = [];
  if (kws.length > 0) {
    const conditions = kws.map(
      (k) =>
        sql`(${productsTable.concerns}::jsonb @> ${JSON.stringify([k])}::jsonb OR ${productsTable.skinTypes}::jsonb @> ${JSON.stringify([k])}::jsonb)`,
    );
    const rows = await db
      .select()
      .from(productsTable)
      .where(or(...(conditions as any)) as any)
      .orderBy(desc(productsTable.popularity))
      .limit(4);
    recs = rows.map(serializeProduct);
  }
  if (recs.length === 0) {
    const rows = await db
      .select()
      .from(productsTable)
      .orderBy(desc(productsTable.popularity))
      .limit(4);
    recs = rows.map(serializeProduct);
  }

  res.json(
    ChatMessageResponse.parse({
      reply,
      recommendations: recs,
    }),
  );
});

export default router;
