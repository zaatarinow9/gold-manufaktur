"use server";

import { routing, type AppLocale } from "@/i18n/routing";
import { requireAdminAccess } from "@/lib/admin/auth";

const languageNames: Record<AppLocale, string> = {
  ar: "Arabic (Modern Standard Arabic, as used by Syrian and Gulf jewellers)",
  de: "German",
  en: "English (British spelling)",
  fr: "French",
  ku: "Kurdish Kurmanji (Latin script)",
  tr: "Turkish",
};

export type TranslateResult =
  | { ok: true; translations: Partial<Record<AppLocale, Record<string, string>>> }
  | { error: "NOT_CONFIGURED" | "NO_ACCESS" | "FAILED"; ok: false };

function isLocale(value: string): value is AppLocale {
  return (routing.locales as readonly string[]).includes(value);
}

/**
 * Translates short shop texts (product and category names, descriptions,
 * promo texts) from one language into the others with OpenAI. The key is read
 * from OPENAI_API_KEY; the model can be changed with OPENAI_TRANSLATION_MODEL.
 */
export async function translateTextsAction(
  dashboardLocale: AppLocale,
  input: { sourceLocale: string; targets: string[]; texts: Record<string, string> }
): Promise<TranslateResult> {
  const access = await requireAdminAccess(dashboardLocale, ["super_admin", "admin", "marketing"]);
  if (access.state !== "authenticated") return { error: "NO_ACCESS", ok: false };

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return { error: "NOT_CONFIGURED", ok: false };

  if (!isLocale(input.sourceLocale)) return { error: "FAILED", ok: false };
  const targets = input.targets.filter((locale): locale is AppLocale => isLocale(locale) && locale !== input.sourceLocale);
  const texts = Object.fromEntries(
    Object.entries(input.texts)
      .map(([key, value]) => [key.slice(0, 60), String(value).slice(0, 4000).trim()])
      .filter(([, value]) => value.length > 0)
  );
  if (targets.length === 0 || Object.keys(texts).length === 0) return { ok: true, translations: {} };

  const model = process.env.OPENAI_TRANSLATION_MODEL?.trim() || "gpt-4o-mini";
  const instructions = [
    "You translate texts for the website of GoldHelwah, a gold jewellery house in Saarbrücken, Germany, run by a Syrian family.",
    "The texts are product names, category names and short descriptions of gold jewellery (necklaces, coin necklaces, bangles, bridal sets, wedding rings).",
    "Translate naturally and idiomatically, the way a professional jeweller in each market would write it. Keep it short and elegant; do not add claims, prices or emojis.",
    "Keep numbers, karat values, hallmarks (585, 750, 875, 916), product codes and the brand name GoldHelwah unchanged.",
    `Source language: ${languageNames[input.sourceLocale]}.`,
    `Return only JSON of the form {"<locale>": {"<key>": "<translation>"}} for these locales: ${targets
      .map((locale) => `"${locale}" = ${languageNames[locale]}`)
      .join("; ")}. Use exactly the keys you are given.`,
  ].join("\n");

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      body: JSON.stringify({
        messages: [
          { content: instructions, role: "system" },
          { content: JSON.stringify(texts), role: "user" },
        ],
        model,
        response_format: { type: "json_object" },
        temperature: 0.2,
      }),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      method: "POST",
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      console.error(`[translate] OpenAI responded ${response.status}`);
      return { error: "FAILED", ok: false };
    }

    const payload = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const parsed = JSON.parse(payload.choices?.[0]?.message?.content ?? "{}") as Record<string, Record<string, unknown>>;
    const translations: Partial<Record<AppLocale, Record<string, string>>> = {};

    for (const locale of targets) {
      const entry = parsed[locale];
      if (!entry || typeof entry !== "object") continue;
      translations[locale] = Object.fromEntries(
        Object.keys(texts)
          .map((key) => [key, typeof entry[key] === "string" ? (entry[key] as string).trim() : ""])
          .filter(([, value]) => value.length > 0)
      );
    }

    return { ok: true, translations };
  } catch (error) {
    console.error(`[translate] ${error instanceof Error ? error.message : String(error)}`);
    return { error: "FAILED", ok: false };
  }
}
