"use client";

import clsx from "clsx";
import { Bell, CheckCheck, ChevronRight, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";

import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/[locale]/admin/notification-actions";
import { useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

import type { AdminNotificationItem } from "./AdminNotificationsPanel";
import { useDismiss } from "./useDismiss";

type Props = {
  locale: AppLocale;
  notifications: AdminNotificationItem[];
};

/**
 * The bell in the top bar. It rings and shows a short card when a new
 * notification arrives (the dashboard refreshes itself, see AdminLiveUpdates);
 * a click opens the place the notification is about.
 */
export function AdminNotificationBell({ locale, notifications }: Props) {
  const t = useTranslations("Admin.liveNotifications");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [ringing, setRinging] = useState(false);
  const [toast, setToast] = useState<AdminNotificationItem | null>(null);
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());
  const [, startTransition] = useTransition();
  const seenIds = useRef<Set<string> | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  useDismiss(containerRef, open, () => setOpen(false));

  const unread = notifications.filter((item) => !item.isRead && !readIds.has(item.id));

  // Ring for notifications that were not there on the previous render.
  useEffect(() => {
    const ids = new Set(notifications.map((item) => item.id));
    if (seenIds.current) {
      const fresh = notifications.find((item) => !item.isRead && !seenIds.current!.has(item.id));
      if (fresh) {
        setRinging(true);
        setToast(fresh);
        const stopRing = setTimeout(() => setRinging(false), 1600);
        const hideToast = setTimeout(() => setToast(null), 7000);
        seenIds.current = ids;
        return () => {
          clearTimeout(stopRing);
          clearTimeout(hideToast);
        };
      }
    }
    seenIds.current = ids;
  }, [notifications]);

  const openItem = (item: AdminNotificationItem) => {
    setOpen(false);
    setToast(null);
    if (!item.isRead && !readIds.has(item.id)) {
      setReadIds((current) => new Set(current).add(item.id));
      startTransition(async () => {
        await markNotificationReadAction(locale, item.id);
      });
    }
    if (item.linkPath) router.push(item.linkPath);
  };

  const markAll = () => {
    setReadIds(new Set(notifications.map((item) => item.id)));
    startTransition(async () => {
      await markAllNotificationsReadAction(locale);
    });
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={t("open", { count: unread.length })}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={clsx("admin-icon-button admin-icon-button-quiet relative", ringing && "admin-bell-ring")}
      >
        <Bell className="h-5 w-5" />
        {unread.length > 0 ? (
          <span className="absolute -end-0.5 -top-0.5 flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-gold px-1 text-[0.65rem] font-bold text-[#1a1209]">
            {ringing ? <span className="absolute inset-0 animate-ping rounded-full bg-gold/60" aria-hidden="true" /> : null}
            <span className="relative">{unread.length > 9 ? "9+" : unread.length}</span>
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute end-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-[0.9rem] border border-white/10 bg-[#17120c] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
          <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
            <p className="font-semibold text-foreground">{t("title")}</p>
            {unread.length > 0 ? (
              <button type="button" onClick={markAll} className="admin-button admin-button-ghost admin-button-sm ms-auto">
                <CheckCheck />
                {t("markAll")}
              </button>
            ) : null}
          </div>
          {notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">{t("empty")}</p>
          ) : (
            <ul className="max-h-[60vh] overflow-y-auto">
              {notifications.map((item) => {
                const isUnread = !item.isRead && !readIds.has(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openItem(item)}
                      className="flex w-full items-start gap-3 border-b border-white/[0.04] px-4 py-3 text-start transition hover:bg-gold/[0.06]"
                    >
                      <span className={clsx("mt-1.5 h-2 w-2 shrink-0 rounded-full", isUnread ? "bg-gold" : "bg-white/15")} />
                      <span className="min-w-0 flex-1">
                        <span className={clsx("block text-sm", isUnread ? "font-semibold text-foreground" : "text-foreground/80")}>
                          {item.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-muted [overflow-wrap:anywhere]">{item.message}</span>
                        <span className="mt-1 block text-[0.7rem] text-text-soft">{item.time}</span>
                      </span>
                      {item.linkPath ? <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted rtl:rotate-180" /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}

      {/* Portaled to <body>: the sticky top bar uses a backdrop filter, which
          would otherwise pin this "fixed" card inside the bar. */}
      {toast && typeof document !== "undefined" ? createPortal(
        <div className="admin-toast-in fixed bottom-5 end-5 z-[60] w-[min(22rem,calc(100vw-2.5rem))]" role="status" aria-live="polite">
          <div className="flex items-start gap-3 rounded-[0.9rem] border border-gold/30 bg-[#1c150d] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-soft">
              <Bell className="h-4 w-4" />
            </span>
            <button type="button" onClick={() => openItem(toast)} className="min-w-0 flex-1 text-start">
              <span className="block text-sm font-semibold text-foreground">{toast.title}</span>
              <span className="mt-0.5 block text-xs leading-5 text-muted">{toast.message}</span>
              <span className="mt-1.5 inline-block text-xs font-medium text-gold-soft">{t("view")}</span>
            </button>
            <button
              type="button"
              aria-label={t("dismiss")}
              onClick={() => setToast(null)}
              className="shrink-0 rounded-full p-1 text-muted transition hover:bg-white/10 hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      , document.body) : null}
    </div>
  );
}
