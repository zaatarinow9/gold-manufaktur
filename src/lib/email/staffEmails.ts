import "server-only";

import { getTranslations } from "next-intl/server";

import type { AppLocale } from "@/i18n/routing";
import type { OrderDetailRecord } from "@/lib/db/orders";
import { renderEmailLayout } from "@/lib/email/layout";

/**
 * Emails sent to the team (workshop managers and their staff). They are
 * written in the language of the person who triggered them, share one
 * layout, and never contain customer contact details.
 */

type Row = { label: string; value: string };

type StaffEmailContent = {
  ctaLabel?: string;
  ctaUrl?: string;
  footnote?: string;
  greeting: string;
  paragraphs: string[];
  rows?: Row[];
  subject: string;
};

async function renderStaffEmail(locale: AppLocale, content: StaffEmailContent) {
  const t = await getTranslations({ locale, namespace: "StaffEmail" });
  const rows = (content.rows ?? []).filter((row) => row.value.trim().length > 0);

  const text = [
    content.greeting,
    "",
    ...content.paragraphs.flatMap((paragraph) => [paragraph, ""]),
    ...rows.map((row) => `${row.label}: ${row.value}`),
    rows.length ? "" : null,
    content.ctaUrl ? `${content.ctaLabel ?? ""}: ${content.ctaUrl}` : null,
    content.footnote ? `\n${content.footnote}` : null,
    "",
    t("signature"),
  ]
    .filter((line) => line !== null)
    .join("\n");

  const html = renderEmailLayout({
    footnote: content.footnote,
    greeting: content.greeting,
    linkFallbackLabel: content.ctaUrl ? t("linkFallback") : undefined,
    locale,
    paragraphs: content.paragraphs,
    preheader: content.paragraphs[0],
    primaryAction: content.ctaUrl ? { href: content.ctaUrl, label: content.ctaLabel ?? content.ctaUrl } : undefined,
    rows,
    signature: t("signature"),
    title: content.subject,
  });

  return { html, subject: content.subject, text };
}

export async function buildStaffAccessEmailContent(input: {
  callbackUrl: string;
  displayName: string;
  kind: "invite" | "password_reset";
  locale: AppLocale;
  roleLabel?: "manager" | "employee" | "staff";
  workshopName?: string;
}) {
  const t = await getTranslations({ locale: input.locale, namespace: "StaffEmail" });
  const name = input.displayName.trim();
  if (input.kind === "password_reset") {
    return renderStaffEmail(input.locale, {
      ctaLabel: t("reset.cta"),
      ctaUrl: input.callbackUrl,
      footnote: t("privateLink"),
      greeting: name ? t("greeting", { name }) : t("greetingPlain"),
      paragraphs: [t("reset.intro")],
      subject: t("reset.subject"),
    });
  }

  const intro =
    input.roleLabel === "manager" && input.workshopName
      ? t("invite.introManager", { workshop: input.workshopName })
      : input.roleLabel === "employee" && input.workshopName
        ? t("invite.introEmployee", { workshop: input.workshopName })
        : t("invite.introStaff");

  return renderStaffEmail(input.locale, {
    ctaLabel: t("invite.cta"),
    ctaUrl: input.callbackUrl,
    footnote: t("privateLink"),
    greeting: name ? t("greeting", { name }) : t("greetingPlain"),
    paragraphs: [intro, t("invite.steps")],
    subject: t("invite.subject"),
  });
}

const detailFieldKeys: Record<string, string> = {
  braceletSize: "braceletSize",
  chainLength: "chainLength",
  customerNotes: "customerNotes",
  deliveryNotes: "deliveryNotes",
  engravingText: "engravingText",
  goldColor: "goldColor",
  goldKarat: "goldKarat",
  nameLanguage: "nameLanguage",
  nameText: "nameText",
  packagingNotes: "packagingNotes",
  qualityRequirements: "qualityRequirements",
  ringSize: "ringSize",
  specialInstructions: "attachmentNotes",
  stoneColor: "stoneColor",
  stoneType: "stoneType",
  weightGrams: "estimatedWeight",
  workshopNotes: "workshopNotes",
};

function formatOptionValue(value: unknown) {
  if (Array.isArray(value)) return value.filter((item) => typeof item === "string").join(", ");
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  if (typeof value === "string") return value.trim();
  return "";
}

/** The production details a workshop needs; no customer contact data. */
export async function buildOrderDetailRows(locale: AppLocale, order: OrderDetailRecord): Promise<Row[]> {
  const t = await getTranslations({ locale, namespace: "StaffEmail" });
  const ta = await getTranslations({ locale, namespace: "Admin" });
  const format = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  const item = order.items[0];
  const rows: Row[] = [
    { label: t("rows.order"), value: order.internalOrderNumber },
    { label: t("rows.product"), value: item?.productName || order.previewProductName },
    { label: t("rows.quantity"), value: String(item?.quantity ?? order.itemCount ?? 1) },
    { label: t("rows.priority"), value: ta(`priority.${order.priority}`) },
    { label: t("rows.dueDate"), value: order.dueDate ? format.format(new Date(order.dueDate)) : "" },
  ];

  for (const orderItem of order.items) {
    for (const option of orderItem.selectedOptions) {
      rows.push({ label: option.label, value: formatOptionValue(option.value) });
    }
  }

  const groups = [order.goldDetails, order.measurements, order.personalization, order.stones, order.notes];
  for (const group of groups) {
    for (const [key, value] of Object.entries(group)) {
      const fieldKey = detailFieldKeys[key];
      if (!fieldKey || !value?.trim()) continue;
      rows.push({ label: ta(`newOrder.fields.${fieldKey}`), value });
    }
  }

  return rows;
}

export async function buildWorkshopOrderEmail(input: {
  locale: AppLocale;
  note: string;
  order: OrderDetailRecord;
  recipientName: string;
  url: string;
  workshopName: string;
}) {
  const t = await getTranslations({ locale: input.locale, namespace: "StaffEmail" });
  const rows = await buildOrderDetailRows(input.locale, input.order);
  if (input.note) rows.splice(1, 0, { label: t("rows.noteFromOffice"), value: input.note });
  return renderStaffEmail(input.locale, {
    ctaLabel: t("workshopOrder.cta"),
    ctaUrl: input.url,
    greeting: input.recipientName ? t("greeting", { name: input.recipientName }) : t("greetingPlain"),
    paragraphs: [t("workshopOrder.intro", { workshop: input.workshopName }), t("workshopOrder.next")],
    rows,
    subject: t("workshopOrder.subject", { order: input.order.internalOrderNumber }),
  });
}

export async function buildEmployeeTaskEmail(input: {
  locale: AppLocale;
  managerName: string;
  note: string;
  order: OrderDetailRecord;
  recipientName: string;
  url: string;
}) {
  const t = await getTranslations({ locale: input.locale, namespace: "StaffEmail" });
  const rows = await buildOrderDetailRows(input.locale, input.order);
  if (input.note) rows.splice(1, 0, { label: t("rows.noteFromManager"), value: input.note });
  return renderStaffEmail(input.locale, {
    ctaLabel: t("employeeTask.cta"),
    ctaUrl: input.url,
    greeting: input.recipientName ? t("greeting", { name: input.recipientName }) : t("greetingPlain"),
    paragraphs: [t("employeeTask.intro", { manager: input.managerName }), t("employeeTask.next")],
    rows,
    subject: t("employeeTask.subject", { order: input.order.internalOrderNumber }),
  });
}

export async function buildTaskAlertEmail(input: {
  employeeName: string;
  locale: AppLocale;
  note: string;
  orderNumber: string;
  recipientName: string;
  status: "declined" | "problem";
  url: string;
}) {
  const t = await getTranslations({ locale: input.locale, namespace: "StaffEmail" });
  return renderStaffEmail(input.locale, {
    ctaLabel: t("taskAlert.cta"),
    ctaUrl: input.url,
    greeting: input.recipientName ? t("greeting", { name: input.recipientName }) : t("greetingPlain"),
    paragraphs: [t(`taskAlert.${input.status}`, { employee: input.employeeName, order: input.orderNumber })],
    rows: input.note ? [{ label: t("rows.reason"), value: input.note }] : [],
    subject: t(`taskAlert.${input.status}Subject`, { order: input.orderNumber }),
  });
}
