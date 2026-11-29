"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import type { RealtimeChannel } from "@supabase/supabase-js";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

/** Tables whose changes should show up in the dashboard without a reload. */
const watchedTables = ["admin_notifications", "customer_inquiries", "orders", "staff_messages", "support_tickets"] as const;

/**
 * Keeps the dashboard live: listens to database changes the signed-in staff
 * member may see (row-level security applies) and refreshes the server data
 * when something arrives. A slow fallback refresh covers dropped connections.
 */
export function AdminLiveUpdates() {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const refreshSoon = () => {
      if (timer.current) clearTimeout(timer.current);
      // Several rows often change together (order + notification); refresh once.
      timer.current = setTimeout(() => router.refresh(), 500);
    };

    // Live updates are a convenience: if they cannot start, the dashboard keeps
    // working with the fallback refresh below.
    let supabase: ReturnType<typeof createSupabaseBrowserClient> = null;
    let channel: RealtimeChannel | null = null;
    try {
      supabase = createSupabaseBrowserClient();
      if (supabase) {
        const liveChannel = supabase.channel("admin-live-updates");
        for (const table of watchedTables) {
          liveChannel.on("postgres_changes", { event: "*", schema: "public", table }, refreshSoon);
        }
        liveChannel.subscribe();
        channel = liveChannel;
      }
    } catch (error) {
      console.warn("[live updates] unavailable", error);
    }

    const onVisible = () => {
      if (document.visibilityState === "visible") refreshSoon();
    };
    document.addEventListener("visibilitychange", onVisible);
    const fallback = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 60_000);

    return () => {
      if (timer.current) clearTimeout(timer.current);
      clearInterval(fallback);
      document.removeEventListener("visibilitychange", onVisible);
      if (supabase && channel) void supabase.removeChannel(channel);
    };
  }, [router]);

  return null;
}
