import "server-only";

import type { Json } from "@/lib/supabase/types";
import { emailSiteUrl, escapeHtml, renderEmailLayout, renderEmailRows } from "@/lib/email/layout";
import { companyInfo, siteName } from "@/lib/site";
import type { AppLocale } from "@/i18n/routing";
import { normalizePublicTrackingStage } from "@/lib/orderTracking/publicStages";
import type { PublicTrackingStage } from "@/types/admin";

export type CustomerEmailTemplateType =
  | "order_confirmation"
  | "public_stage_update";

export type CustomerEmailItem = {
  customerNote: string | null;
  designLanguage: string | null;
  karat: string | null;
  name: string;
  quantity: number;
  requestedName: string | null;
  totalPrice: number | null;
  unitPrice: number | null;
  weight: string | null;
};

type CustomerEmailCopy = {
  brandLabel: string;
  confirmationLead: string;
  confirmationNextStep: string;
  confirmationSubject: string;
  confirmationTitle: string;
  customerNoteLabel: string;
  footerLabel: string;
  homepageLabel: string;
  menuLabel: string;
  notProvided: string;
  progressDescription: string;
  progressTitle: string;
  productDetailsTitle: string;
  stages: Record<PublicTrackingStage, string>;
  stageDescriptions: Record<PublicTrackingStage, string>;
  stageLeadPrefix: string;
  stageSubjects: Record<PublicTrackingStage, string>;
  tableLabels: {
    customerNote: string;
    designLanguage: string;
    karat: string;
    productName: string;
    quantity: string;
    requestedName: string;
    totalPrice: string;
    unitPrice: string;
    weight: string;
  };
  textGreeting: (customerName: string) => string;
  trackingHelp: string;
  trackingNumberLabel: string;
  totalAmountLabel: string;
};

type CustomerOrderEmailInput = {
  currency?: string | null;
  customerName: string;
  customerNote?: string | null;
  items: CustomerEmailItem[];
  locale: AppLocale;
  publicStage?: PublicTrackingStage | null;
  totalAmount?: number | null;
  trackingNumber: string;
  type: CustomerEmailTemplateType;
};

const germanCopy: CustomerEmailCopy = {
  brandLabel: "GoldHelwah GmbH",
  confirmationLead:
    "Vielen Dank, dass Sie sich für GoldHelwah entschieden haben. Wir haben Ihren Auftrag erhalten und bestätigt.",
  confirmationNextStep:
    'Sie können Ihren Auftrag über den Menüpunkt "Auftrag verfolgen" auf unserer Website verfolgen und dort Ihre Tracking-Nummer eingeben.',
  confirmationSubject: "Wir haben Ihren Auftrag erhalten - GoldHelwah",
  confirmationTitle: "Wir haben Ihren Auftrag erhalten",
  customerNoteLabel: "Kundenhinweis",
  footerLabel: "Kontaktinformationen",
  homepageLabel: "Website",
  menuLabel: "Auftrag verfolgen",
  notProvided: "Nicht angegeben",
  progressDescription:
    "Öffentliche Statusupdates werden nur für Werkstatt, Versand und Abholung angezeigt.",
  progressTitle: "Öffentlicher Status",
  productDetailsTitle: "Produktdetails",
  stages: {
    order_in_workshop: "Auftrag in der Werkstatt",
    shipping: "Auftrag wird versendet",
    ready_for_pickup: "Bereit zur Abholung",
  },
  stageDescriptions: {
    order_in_workshop: "Ihr Auftrag befindet sich jetzt in unserer Werkstatt.",
    shipping: "Ihr Auftrag wird jetzt versendet.",
    ready_for_pickup: "Ihr Auftrag ist jetzt zur Abholung bereit.",
  },
  stageLeadPrefix: "Aktuelle öffentliche Phase",
  stageSubjects: {
    order_in_workshop: "Ihr Auftrag ist jetzt in der Werkstatt - GoldHelwah",
    shipping: "Ihr Auftrag wird versendet - GoldHelwah",
    ready_for_pickup: "Ihr Auftrag ist abholbereit - GoldHelwah",
  },
  tableLabels: {
    customerNote: "Kundennotiz",
    designLanguage: "Designsprache",
    karat: "Legierung",
    productName: "Produkt",
    quantity: "Menge",
    requestedName: "Gewünschter Name",
    totalPrice: "Gesamtbetrag",
    unitPrice: "Einzelpreis",
    weight: "Gewicht",
  },
  textGreeting: (customerName) =>
    customerName ? `Guten Tag ${customerName},` : "Guten Tag,",
  trackingHelp:
    'Sie können Ihren Auftrag über den Menüpunkt "Auftrag verfolgen" auf unserer Website verfolgen und dort Ihre Tracking-Nummer eingeben.',
  trackingNumberLabel: "Tracking-Nummer",
  totalAmountLabel: "Gesamtbetrag",
};


function formatCurrency(
  amount: number | null | undefined,
  currency: string | null | undefined,
  fallback: string
) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    return fallback;
  }

  const normalizedCurrency = (currency || "EUR").trim().toUpperCase() || "EUR";

  try {
    return new Intl.NumberFormat("de", {
      currency: normalizedCurrency,
      style: "currency",
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${normalizedCurrency}`;
  }
}



function normalizeText(value?: string | null) {
  const normalized = value?.trim() ?? "";
  return normalized.length > 0 ? normalized : "";
}

function renderTextOrFallback(value: string | null | undefined, fallback: string) {
  const normalized = normalizeText(value);
  return normalized || fallback;
}




function buildTextBody(input: CustomerOrderEmailInput, copy: CustomerEmailCopy) {
  const homepageUrl = emailSiteUrl();
  const publicStageLine =
    input.type === "public_stage_update" && input.publicStage
      ? `${copy.stageLeadPrefix}: ${copy.stages[input.publicStage]}`
      : "";
  const totalAmount = formatCurrency(input.totalAmount, input.currency, copy.notProvided);
  const customerNote = normalizeText(input.customerNote);
  const itemLines = input.items.flatMap((item, index) => {
    const unitPrice = formatCurrency(item.unitPrice, input.currency, copy.notProvided);
    const totalPrice = formatCurrency(item.totalPrice, input.currency, copy.notProvided);

    return [
      `${index + 1}. ${item.name}`,
      `   ${copy.tableLabels.quantity}: ${item.quantity}`,
      `   ${copy.tableLabels.karat}: ${renderTextOrFallback(item.karat, copy.notProvided)}`,
      `   ${copy.tableLabels.weight}: ${renderTextOrFallback(item.weight, copy.notProvided)}`,
      `   ${copy.tableLabels.requestedName}: ${renderTextOrFallback(item.requestedName, copy.notProvided)}`,
      `   ${copy.tableLabels.designLanguage}: ${renderTextOrFallback(item.designLanguage, copy.notProvided)}`,
      `   ${copy.tableLabels.customerNote}: ${renderTextOrFallback(item.customerNote, copy.notProvided)}`,
      `   ${copy.tableLabels.unitPrice}: ${unitPrice}`,
      `   ${copy.tableLabels.totalPrice}: ${totalPrice}`,
    ];
  });

  const intro =
    input.type === "order_confirmation"
      ? `${copy.confirmationTitle}\n${copy.confirmationLead}\n${copy.confirmationNextStep}`
      : input.publicStage
        ? `${copy.stageLeadPrefix}: ${copy.stages[input.publicStage]}\n${copy.stageDescriptions[input.publicStage]}`
        : copy.progressDescription;

  return [
    siteName,
    "",
    copy.textGreeting(input.customerName),
    "",
    intro,
    "",
    `${copy.trackingNumberLabel}: ${input.trackingNumber}`,
    publicStageLine,
    `${copy.totalAmountLabel}: ${totalAmount}`,
    customerNote ? `${copy.customerNoteLabel}: ${customerNote}` : "",
    "",
    copy.productDetailsTitle,
    ...itemLines,
    "",
    copy.trackingHelp,
    homepageUrl,
    "",
    `${copy.footerLabel}:`,
    companyInfo.address,
    companyInfo.phoneDisplay,
    companyInfo.emailDisplay,
  ]
    .filter(Boolean)
    .join("\n");
}

const stageOrder = ["order_in_workshop", "shipping", "ready_for_pickup"] as const;

/** The three public steps as a small row of gold, filled up to the current one. */
function renderProgress(copy: CustomerEmailCopy, publicStage: PublicTrackingStage | null) {
  const currentIndex = publicStage ? stageOrder.indexOf(publicStage) : -1;
  const cells = stageOrder
    .map((stage, index) => {
      const reached = index <= currentIndex;
      return `<td width="33%" style="padding:0 4px;vertical-align:top;text-align:center;">
  <div style="height:4px;border-radius:4px;background:${reached ? "#d9b56f" : "#33291c"};"></div>
  <div style="margin-top:10px;font-size:12px;line-height:1.5;color:${index === currentIndex ? "#f1e8d6" : "#b4a68c"};font-weight:${index === currentIndex ? "700" : "400"};">${escapeHtml(copy.stages[stage])}</div>
</td>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 6px 0;"><tr>${cells}</tr></table>`;
}

function buildHtmlBody(input: CustomerOrderEmailInput, copy: CustomerEmailCopy) {
  const customerNote = normalizeText(input.customerNote);
  const totalAmount = formatCurrency(input.totalAmount, input.currency, copy.notProvided);
  const title =
    input.type === "order_confirmation"
      ? copy.confirmationTitle
      : input.publicStage
        ? copy.stages[input.publicStage]
        : copy.progressTitle;
  const paragraphs =
    input.type === "order_confirmation"
      ? [copy.confirmationLead, copy.confirmationNextStep]
      : input.publicStage
        ? [copy.stageDescriptions[input.publicStage], copy.trackingHelp]
        : [copy.progressDescription];

  const items = input.items
    .map((item) => {
      const rows = [
        { label: copy.tableLabels.quantity, value: String(item.quantity) },
        { label: copy.tableLabels.karat, value: normalizeText(item.karat) },
        { label: copy.tableLabels.weight, value: normalizeText(item.weight) },
        { label: copy.tableLabels.requestedName, value: normalizeText(item.requestedName) },
        { label: copy.tableLabels.designLanguage, value: normalizeText(item.designLanguage) },
        { label: copy.tableLabels.customerNote, value: normalizeText(item.customerNote) },
        {
          label: copy.tableLabels.totalPrice,
          value: typeof item.totalPrice === "number" ? formatCurrency(item.totalPrice, input.currency, "") : "",
        },
      ];
      return `<p style="margin:22px 0 8px 0;color:#d9b56f;font-size:15px;font-weight:600;">${escapeHtml(item.name)}</p>${renderEmailRows(rows, input.locale)}`;
    })
    .join("");

  return renderEmailLayout({
    eyebrow: copy.brandLabel,
    extraHtml: [
      input.type === "public_stage_update" ? renderProgress(copy, input.publicStage ?? null) : "",
      items ? `<p style="margin:26px 0 0 0;color:#b4a68c;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;">${escapeHtml(copy.productDetailsTitle)}</p>${items}` : "",
    ].join(""),
    greeting: copy.textGreeting(input.customerName),
    locale: "de",
    paragraphs,
    preheader: paragraphs[0],
    primaryAction: {
      href: `${emailSiteUrl()}/de/tracking/${encodeURIComponent(input.trackingNumber)}`,
      label: copy.menuLabel,
    },
    rows: [
      { label: copy.trackingNumberLabel, value: input.trackingNumber },
      { label: copy.totalAmountLabel, value: typeof input.totalAmount === "number" ? totalAmount : "" },
      { label: copy.customerNoteLabel, value: customerNote },
    ],
    title,
  });
}

export function buildCustomerOrderEmail(input: CustomerOrderEmailInput) {
  const subject =
    input.type === "order_confirmation"
      ? germanCopy.confirmationSubject
      : input.publicStage
        ? germanCopy.stageSubjects[input.publicStage]
        : germanCopy.confirmationSubject;

  return {
    html: buildHtmlBody(input, germanCopy),
    subject,
    text: buildTextBody(input, germanCopy),
  };
}

export function getEmailTemplateTypeFromMetadata(
  metadata: Json | null | undefined
): CustomerEmailTemplateType | null {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    return null;
  }

  const templateType = (metadata as Record<string, Json | undefined>).templateType;

  return templateType === "order_confirmation" || templateType === "public_stage_update"
    ? templateType
    : null;
}

export function getEmailPublicStageFromMetadata(
  metadata: Json | null | undefined
) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    return null;
  }

  return normalizePublicTrackingStage(
    typeof (metadata as Record<string, Json | undefined>).publicStage === "string"
      ? ((metadata as Record<string, Json | undefined>).publicStage as string)
      : null
  );
}
