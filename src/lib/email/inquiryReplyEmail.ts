import "server-only";

import { brandLogoPath, companyInfo, siteName } from "@/lib/site";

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

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.goldhelwah.de").replace(/\/$/, "");
}

function logoUrl() {
  return process.env.EMAIL_LOGO_URL?.trim() || `${siteUrl()}${brandLogoPath}`;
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
  const dir = locale === "ar" ? "rtl" : "ltr";
  const align = dir === "rtl" ? "right" : "left";
  const paragraphs = input.body
    .trim()
    .split(/\n{2,}/)
    .map(
      (paragraph) =>
        `<p style="margin:0 0 16px 0;font-size:15px;line-height:1.75;color:#2b241a;">${escapeHtml(paragraph).replace(/\n/g, "<br />")}</p>`
    )
    .join("");
  const product = input.productName?.trim();

  const html = `<!doctype html>
<html lang="${locale}" dir="${dir}">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${escapeHtml(input.subject)}</title></head>
<body style="margin:0;padding:0;background:#f4efe6;font-family:'Segoe UI',Tahoma,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4efe6;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e8dcc4;">
        <tr><td style="background:#16110b;padding:28px 32px;text-align:center;">
          <img src="${escapeHtml(logoUrl())}" alt="${escapeHtml(siteName)}" width="72" style="display:inline-block;max-width:72px;height:auto;border:0;" />
          <div style="margin-top:10px;color:#e8cd8f;font-size:13px;letter-spacing:0.18em;text-transform:uppercase;">${escapeHtml(siteName)}</div>
        </td></tr>
        <tr><td style="height:3px;background:linear-gradient(90deg,#8d6a33,#e8cd8f,#8d6a33);background-color:#c9a35a;"></td></tr>
        <tr><td dir="${dir}" style="padding:32px 32px 8px 32px;text-align:${align};">
          <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#a07c3f;">${escapeHtml(strings.yourRequest)}</div>
          <h1 style="margin:8px 0 0 0;font-size:22px;line-height:1.35;color:#16110b;font-weight:600;">${escapeHtml(input.subject)}</h1>
          ${product ? `<div style="margin-top:10px;font-size:13px;color:#7a6a52;">${escapeHtml(strings.product)}: <strong style="color:#2b241a;">${escapeHtml(product)}</strong></div>` : ""}
        </td></tr>
        <tr><td dir="${dir}" style="padding:20px 32px 8px 32px;text-align:${align};">${paragraphs}</td></tr>
        ${
          input.attachmentNames.length > 0
            ? `<tr><td dir="${dir}" style="padding:0 32px 16px 32px;text-align:${align};">
          <div style="border-top:1px solid #eee3cf;padding-top:16px;font-size:13px;color:#7a6a52;">${escapeHtml(strings.attachments)}</div>
          <ul style="margin:8px 0 0 0;padding-${dir === "rtl" ? "right" : "left"}:18px;font-size:14px;color:#2b241a;line-height:1.7;">
            ${input.attachmentNames.map((name) => `<li>${escapeHtml(name)}</li>`).join("")}
          </ul>
        </td></tr>`
            : ""
        }
        <tr><td style="padding:24px 32px 28px 32px;background:#faf6ee;border-top:1px solid #eee3cf;text-align:center;font-size:13px;line-height:1.8;color:#7a6a52;">
          <strong style="color:#2b241a;">${escapeHtml(companyInfo.name)}</strong><br />
          ${escapeHtml(companyInfo.address)}<br />
          <a href="${escapeHtml(companyInfo.phoneHref)}" style="color:#a07c3f;text-decoration:none;" dir="ltr">${escapeHtml(companyInfo.phoneDisplay)}</a>
          &nbsp;·&nbsp;
          <a href="${escapeHtml(companyInfo.emailHref)}" style="color:#a07c3f;text-decoration:none;">${escapeHtml(companyInfo.emailDisplay)}</a><br />
          <a href="${escapeHtml(siteUrl())}" style="color:#a07c3f;text-decoration:none;">${escapeHtml(siteUrl().replace(/^https?:\/\//, ""))}</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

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
