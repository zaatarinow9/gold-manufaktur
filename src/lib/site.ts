import { notFound } from "next/navigation";

import { routing, type AppLocale } from "@/i18n/routing";
import { getPhoneHref, normalizePhoneNumber } from "@/lib/phone";

export const siteName = "GoldHelwah GmbH";
/** The shop's public address; used for links in e-mails. */
export const productionSiteUrl = "https://www.goldhelwah.de";
export const brandLogoPath = "/brand/goldhelwah-logo.svg";

/** Main pages shown in the header. */
export const siteNavigation = [
  { href: "/", key: "home" },
  { href: "/shop", key: "shop" },
  { href: "/tracking", key: "tracking" },
  { href: "/contact", key: "contact" },
] as const;

/** Legal pages, linked from the footer and the mobile menu. */
export const legalNavigation = [
  { href: "/impressum", key: "impressum" },
  { href: "/datenschutz", key: "privacy" },
  { href: "/agb", key: "agb" },
] as const;

export const localeLabels: Record<AppLocale, string> = {
  de: "Deutsch",
  ar: "العربية",
  en: "English",
  fr: "Français",
  tr: "Türkçe",
  ku: "Kurdî",
};

const rtlLocales = new Set<AppLocale>(["ar"]);
const companyPhoneNumber = normalizePhoneNumber("+49 173 5371225");

export const companyInfo = {
  name: "GoldHelwah GmbH",
  address: "Breite Straße 9, 66115 Saarbrücken",
  emailDisplay: "info@goldhelwah.de",
  emailHref: "mailto:info@goldhelwah.de",
  phoneDisplay: "+49 173 5371225",
  phoneHref: getPhoneHref(companyPhoneNumber),
  whatsappHref: `https://wa.me/${companyPhoneNumber.replace(/\D/g, "")}`,
  instagramHref: "https://www.instagram.com/gold.helwah",
  facebookHref: "https://www.facebook.com/Gold.Helwah",
  tiktokHref: "https://www.tiktok.com/@gold.helwah",
  snapchatHref: "https://www.snapchat.com/@khaledhelwah",
} as const;

const mapQuery = encodeURIComponent(companyInfo.address);

export const companyDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`;
export const companyMapEmbedUrl = `https://www.google.com/maps?q=${mapQuery}&z=16&output=embed`;

export function isValidLocale(value: string): value is AppLocale {
  return routing.locales.includes(value as AppLocale);
}

export function getDirection(locale: AppLocale) {
  return rtlLocales.has(locale) ? "rtl" : "ltr";
}

export function getBrandLogoAlt(locale: AppLocale) {
  if (locale === "de") {
    return "GoldHelwah GmbH Logo";
  }

  if (locale === "ar") {
    return "شعار GoldHelwah GmbH";
  }

  return "GoldHelwah GmbH logo";
}

export async function resolveLocale(
  params: Promise<{ locale: string }>
): Promise<AppLocale> {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  return locale;
}
