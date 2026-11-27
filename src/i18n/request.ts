import { getRequestConfig } from "next-intl/server";

import { routing, type AppLocale } from "./routing";

type Messages = Record<string, unknown>;

/**
 * Languages whose file only covers the public site. Missing texts (the
 * dashboard and staff emails) are taken from German, the shop's working
 * language.
 */
const partialLocales = new Set<AppLocale>(["ku"]);

function hasLocale(value: string): value is AppLocale {
  return routing.locales.includes(value as AppLocale);
}

function isPlainObject(value: unknown): value is Messages {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeMessages(base: Messages, override: Messages): Messages {
  const merged: Messages = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const baseValue = merged[key];
    merged[key] = isPlainObject(baseValue) && isPlainObject(value) ? mergeMessages(baseValue, value) : value;
  }
  return merged;
}

async function loadMessages(locale: AppLocale): Promise<Messages> {
  return (await import(`../../messages/${locale}.json`)).default;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale;
  const locale =
    requestedLocale && hasLocale(requestedLocale)
      ? requestedLocale
      : routing.defaultLocale;

  const messages = partialLocales.has(locale)
    ? mergeMessages(await loadMessages(routing.defaultLocale), await loadMessages(locale))
    : await loadMessages(locale);

  return { locale, messages };
});
