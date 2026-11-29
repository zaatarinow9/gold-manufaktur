import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminShellUser } from "@/lib/admin/auth";
import { localizeNotification } from "@/lib/admin/notificationText";
import { getAdminNavCounts } from "@/lib/db/adminNotifications";
import { getScopedAdminNotifications } from "@/lib/db/notifications";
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
  const isSignedIn = currentUser.id !== "guest";
  const [navCounts, notificationRecords] = await Promise.all([
    isSignedIn ? getAdminNavCounts(currentUser) : Promise.resolve({}),
    isSignedIn ? getScopedAdminNotifications(currentUser, 10).catch(() => []) : Promise.resolve([]),
  ]);
  const tn = await getTranslations({ locale, namespace: "Admin.notifications" });
  const format = await getFormatter({ locale });
  const notifications = notificationRecords.map((notification) => {
    const text = localizeNotification(notification, tn);
    return {
      id: notification.id,
      isRead: notification.isRead,
      isStale: notification.isStale,
      linkPath: notification.linkPath,
      message: text.message,
      time: format.relativeTime(new Date(notification.createdAt)),
      title: text.title,
    };
  });

  setRequestLocale(locale);

  return (
    // Without a messages prop the provider passes on every text, including
    // the dashboard texts the public layout leaves out.
    <NextIntlClientProvider>
      <AdminShell currentUser={currentUser} navCounts={navCounts} notifications={notifications}>
        {children}
      </AdminShell>
    </NextIntlClientProvider>
  );
}
