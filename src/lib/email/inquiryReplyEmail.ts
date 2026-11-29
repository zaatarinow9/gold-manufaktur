import "server-only";

import { escapeHtml, renderEmailLayout, textToParagraphs } from "@/lib/email/layout";
import { companyInfo } from "@/lib/site";

type ReplyLocale = "ar" | "de" | "en" | "fr" | "ku" | "tr";

const copy: Record<ReplyLocale, { attachments: string; yourRequest: string; product: string }> = {
  ar: { attachments: "المرفقات", product: "القطعة", yourRequest: "ردّاً على استفسارك" },
  de: { attachments: "Anhänge", product: "Stück", yourRequest: "Antwort auf Ihre Anfrage" },
  en: { attachments: "Attachments", product: "Piece", yourRequest: "Reply to your enquiry" },
  fr: { attachments: "Pièces jointes", product: "Pièce", yourRequest: "Réponse à votre demande" },
  ku: { attachments: "Pêvek", product: "Perçe", yourRequest: "Bersiva daxwaza we" },
  tr: { attachments: "Ekler", product: "Parça", yourRequest: "Talebinize yanıt" },
};

/** The subject offered when a reply is started, in the customer's language. */
export const defaultReplySubjects: Record<ReplyLocale, string> = {
  ar: "ردّنا على استفسارك – GoldHelwah",
  de: "Ihre Anfrage bei GoldHelwah",
  en: "Your enquiry at GoldHelwah",
  fr: "Votre demande chez GoldHelwah",
  ku: "Daxwaza we li GoldHelwah",
  tr: "GoldHelwah talebiniz hakkında",
};

export function toReplyLocale(value: string): ReplyLocale {
  return value in copy ? (value as ReplyLocale) : "de";
}

/**
 * A calm, branded e-mail for a reply written in the dashboard: the staff
 * member's text as written, the attachment names, and the shop's contact
 * details. Right-to-left for Arabic.
 */
export function buildInquiryReplyEmail(input: {
  attachmentNames: string[];
  body: string;
  locale: string;
  productName?: string;
  subject: string;
}) {
  const locale = toReplyLocale(input.locale);
  const strings = copy[locale];
  const product = input.productName?.trim();
  const attachmentList = input.attachmentNames.length
    ? `<p style="margin:18px 0 6px 0;color:#b4a68c;font-size:13px;">${escapeHtml(strings.attachments)}</p>
<ul style="margin:0;padding-inline-start:18px;color:#f1e8d6;font-size:14px;line-height:1.8;">${input.attachmentNames
        .map((name) => `<li>${escapeHtml(name)}</li>`)
        .join("")}</ul>`
    : "";

  const html = renderEmailLayout({
    eyebrow: strings.yourRequest,
    extraHtml: attachmentList,
    locale,
    paragraphs: textToParagraphs(input.body),
    preheader: textToParagraphs(input.body)[0],
    rows: product ? [{ label: strings.product, value: product }] : [],
    title: input.subject,
  });

  const text = [
    input.subject,
    product ? `${strings.product}: ${product}` : "",
    "",
    input.body.trim(),
    "",
    input.attachmentNames.length > 0 ? `${strings.attachments}: ${input.attachmentNames.join(", ")}` : "",
    "",
    `${companyInfo.name} · ${companyInfo.address}`,
    `${companyInfo.phoneDisplay} · ${companyInfo.emailDisplay}`,
  ]
    .filter((line, index, lines) => line !== "" || lines[index - 1] !== "")
    .join("\n");

  return { html, text };
}
