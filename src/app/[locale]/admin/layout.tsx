import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminShellUser } from "@/lib/admin/auth";
import { getAdminNavCounts } from "@/lib/db/adminNotifications";
import { resolveLocale } from "@/lib/site";

type AdminLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

// The dashboard is available in every site language (de, ar, en, fr, tr).
function resolveAdminLocale(params: AdminLayoutProps["params"]) {
  return resolveLocale(params);
}

export async function generateMetadata({
  params,
}: Omit<AdminLayoutProps, "children">): Promise<Metadata> {
  const locale = await resolveAdminLocale(params);
  const t = await getTranslations({ locale, namespace: "Admin.meta" });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function AdminLayout({
  children,
  params,
}: AdminLayoutProps) {
  const locale = await resolveAdminLocale(params);
  const currentUser = await getAdminShellUser();
  const navCounts =
    currentUser.id !== "guest" ? await getAdminNavCounts(currentUser) : {};

  setRequestLocale(locale);

  return (
    // Without a messages prop the provider passes on every text, including
    // the dashboard texts the public layout leaves out.
    <NextIntlClientProvider>
      <AdminShell currentUser={currentUser} navCounts={navCounts}>
        {children}
      </AdminShell>
    </NextIntlClientProvider>
  );
}
