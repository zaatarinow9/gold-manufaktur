import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";

import { LocaleDocumentSync } from "@/components/site/LocaleDocumentSync";
import { NavigationProgress } from "@/components/shared/NavigationProgress";
import { LocaleChrome } from "@/components/site/LocaleChrome";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNavbar } from "@/components/site/SiteNavbar";
import { routing } from "@/i18n/routing";
import { createSiteMetadata } from "@/lib/metadata";
import { getDirection, resolveLocale } from "@/lib/site";

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export const dynamicParams = false;

/**
 * Only the texts the public site's client components need are sent to the
 * browser. The dashboard texts (Admin, StaffEmail) make up most of each
 * language file and are provided by the admin layout instead.
 */
const publicNamespaces = ["Nav", "Footer", "Home", "Shop", "Contact", "Tracking", "Promo", "Common"] as const;

function pickPublicMessages(messages: Awaited<ReturnType<typeof getMessages>>) {
  const source = messages as Record<string, unknown>;
  const picked: Record<string, unknown> = {};
  for (const namespace of publicNamespaces) {
    if (namespace in source) picked[namespace] = source[namespace];
  }
  const admin = source.Admin as Record<string, unknown> | undefined;
  // NavigationProgress (shown on every page) uses Admin.loading.
  if (admin?.loading) picked.Admin = { loading: admin.loading };
  return picked;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Omit<LocaleLayoutProps, "children">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return createSiteMetadata(locale);
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const locale = await resolveLocale(params);
  const direction = getDirection(locale);

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      dir={direction}
      data-locale={locale}
      data-dir={direction}
      data-scroll-behavior="smooth"
    >
      <body className="relative bg-background text-foreground antialiased">
    <NextIntlClientProvider messages={pickPublicMessages(messages)}>
      <LocaleDocumentSync locale={locale} direction={direction} />
      <NavigationProgress />
      <div
        className="locale-root"
        dir={direction}
        data-locale={locale}
        data-dir={direction}
      >
        <LocaleChrome navbar={<SiteNavbar />} footer={<SiteFooter />}>
          {children}
        </LocaleChrome>
      </div>
    </NextIntlClientProvider>
      </body>
    </html>
  );
}
