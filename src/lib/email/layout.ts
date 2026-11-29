import "server-only";

import { getSiteBaseUrl } from "@/lib/db/siteSettings";
import { companyInfo, siteName } from "@/lib/site";

/**
 * One calm, dark-and-gold layout for every e-mail the shop sends.
 *
 * The design is dark on purpose: mail apps in dark mode leave dark e-mails
 * alone, so the look stays the same in light and dark mode (light e-mails get
 * colour-inverted by Gmail and others). The logo is a PNG with the header
 * colour baked in, so it never ends up on the wrong background.
 */

const palette = {
  card: "#17120c",
  cardRaised: "#1f1810",
  gold: "#d9b56f",
  goldDeep: "#a9813b",
  line: "#33291c",
  muted: "#b4a68c",
  page: "#0e0b07",
  text: "#f1e8d6",
};

const fonts = {
  body: "'IBM Plex Sans Arabic','Segoe UI','Helvetica Neue',Arial,sans-serif",
  heading: "'Playfair Display','Noto Naskh Arabic',Georgia,'Times New Roman',serif",
};

export type EmailRow = { label: string; value: string };

export type EmailLayoutInput = {
  /** Small gold line above the title. */
  eyebrow?: string;
  /** Shown under the content in muted text. */
  footnote?: string;
  greeting?: string;
  locale: string;
  /** Already-escaped HTML placed after the paragraphs (tables, lists …). */
  extraHtml?: string;
  paragraphs?: string[];
  /** Hidden preview text shown by mail apps next to the subject. */
  preheader?: string;
  primaryAction?: { href: string; label: string };
  /** Shown under the button: the plain link, for apps that block buttons. */
  linkFallbackLabel?: string;
  rows?: EmailRow[];
  signature?: string;
  title: string;
};

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function emailSiteUrl() {
  return getSiteBaseUrl().replace(/\/+$/u, "");
}

function emailLogoUrl() {
  const configured = process.env.EMAIL_LOGO_URL?.trim();
  // Older settings pointed at an SVG on the *.vercel.app address; SVG is not
  // shown by Gmail, so only an explicit raster logo on another host is used.
  if (configured && !/\.svg(\?|$)/iu.test(configured) && !/\.vercel\.app/iu.test(configured)) {
    return configured;
  }
  return `${emailSiteUrl()}/brand/goldhelwah-email-logo.png`;
}

function textDir(locale: string) {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Rows of label/value pairs as a quiet two-column table. */
export function renderEmailRows(rows: EmailRow[], locale: string) {
  const visible = rows.filter((row) => row.value.trim().length > 0);
  if (visible.length === 0) return "";
  const align = textDir(locale) === "rtl" ? "right" : "left";

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 4px 0;border-collapse:collapse;background:${palette.cardRaised};border:1px solid ${palette.line};border-radius:12px;">
${visible
  .map(
    (row, index) => `<tr>
  <td style="padding:12px 16px;${index > 0 ? `border-top:1px solid ${palette.line};` : ""}color:${palette.muted};font-family:${fonts.body};font-size:13px;line-height:1.5;width:38%;vertical-align:top;text-align:${align};">${escapeHtml(row.label)}</td>
  <td style="padding:12px 16px;${index > 0 ? `border-top:1px solid ${palette.line};` : ""}color:${palette.text};font-family:${fonts.body};font-size:14px;line-height:1.5;font-weight:600;vertical-align:top;text-align:${align};white-space:pre-wrap;">${escapeHtml(row.value)}</td>
</tr>`
  )
  .join("")}
</table>`;
}

/** Plain text (blank lines = paragraphs) as e-mail paragraphs. */
export function textToParagraphs(text: string) {
  return text
    .trim()
    .split(/\n{2,}/u)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function renderEmailLayout(input: EmailLayoutInput) {
  const dir = textDir(input.locale);
  const align = dir === "rtl" ? "right" : "left";
  const site = emailSiteUrl();
  const siteLabel = site.replace(/^https?:\/\//u, "");
  const paragraph = (text: string, extra = "") =>
    `<p style="margin:0 0 16px 0;color:${palette.text};font-family:${fonts.body};font-size:15px;line-height:1.75;text-align:${align};${extra}">${escapeHtml(text).replace(/\n/g, "<br />")}</p>`;

  const button = input.primaryAction
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 8px 0;"${dir === "rtl" ? ' align="right"' : ""}>
  <tr><td style="border-radius:999px;background:${palette.gold};">
    <a href="${escapeHtml(input.primaryAction.href)}" style="display:inline-block;padding:13px 28px;border-radius:999px;font-family:${fonts.body};font-size:14px;font-weight:700;letter-spacing:0.02em;color:#17120c;text-decoration:none;">${escapeHtml(input.primaryAction.label)}</a>
  </td></tr>
</table>
<div style="clear:both;"></div>
${
  input.linkFallbackLabel
    ? `<p style="margin:12px 0 0 0;color:${palette.muted};font-family:${fonts.body};font-size:12px;line-height:1.6;text-align:${align};">${escapeHtml(input.linkFallbackLabel)}<br /><a href="${escapeHtml(input.primaryAction.href)}" style="color:${palette.gold};word-break:break-all;text-decoration:underline;">${escapeHtml(input.primaryAction.href)}</a></p>`
    : ""
}`
    : "";

  return `<!doctype html>
<html lang="${escapeHtml(input.locale)}" dir="${dir}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="dark" />
<meta name="supported-color-schemes" content="dark" />
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no" />
<title>${escapeHtml(input.title)}</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=Playfair+Display:wght@500;600&display=swap" rel="stylesheet" />
<style>
  :root { color-scheme: dark; supported-color-schemes: dark; }
  body { margin:0; padding:0; background:${palette.page}; }
  table, td, div, p, li, span { font-family:${fonts.body}; }
  h1 { font-family:${fonts.heading}; }
  a { color:${palette.gold}; }
  a[x-apple-data-detectors], u + #body a { color:inherit !important; text-decoration:none !important; }
  @media (max-width: 620px) { .gh-pad { padding-left:22px !important; padding-right:22px !important; } }
</style>
</head>
<body id="body" style="margin:0;padding:0;background:${palette.page};font-family:${fonts.body};color:${palette.text};">
${input.preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(input.preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${palette.page};padding:28px 12px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${palette.card};border:1px solid ${palette.line};border-radius:20px;overflow:hidden;font-family:${fonts.body};color:${palette.text};">
    <tr><td align="center" style="background:${palette.card};padding:30px 24px 18px 24px;">
      <a href="${escapeHtml(site)}" style="text-decoration:none;"><img src="${escapeHtml(emailLogoUrl())}" alt="${escapeHtml(siteName)}" width="128" style="display:block;width:128px;max-width:128px;height:auto;border:0;" /></a>
    </td></tr>
    <tr><td style="padding:0 40px;" class="gh-pad"><div style="height:1px;line-height:1px;font-size:1px;background:${palette.goldDeep};opacity:0.6;">&nbsp;</div></td></tr>
    <tr><td dir="${dir}" class="gh-pad" style="padding:30px 40px 6px 40px;text-align:${align};">
      ${input.eyebrow ? `<div style="margin:0 0 10px 0;color:${palette.gold};font-family:${fonts.body};font-size:12px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;">${escapeHtml(input.eyebrow)}</div>` : ""}
      <h1 style="margin:0;color:${palette.text};font-family:${fonts.heading};font-size:26px;line-height:1.3;font-weight:600;">${escapeHtml(input.title)}</h1>
    </td></tr>
    <tr><td dir="${dir}" class="gh-pad" style="padding:22px 40px 10px 40px;text-align:${align};">
      ${input.greeting ? paragraph(input.greeting, "font-weight:600;") : ""}
      ${(input.paragraphs ?? []).map((text) => paragraph(text)).join("")}
      ${input.rows?.length ? renderEmailRows(input.rows, input.locale) : ""}
      ${input.extraHtml ?? ""}
      ${button}
      ${input.footnote ? `<p style="margin:20px 0 0 0;color:${palette.muted};font-family:${fonts.body};font-size:13px;line-height:1.65;text-align:${align};">${escapeHtml(input.footnote)}</p>` : ""}
      ${input.signature ? `<p style="margin:26px 0 6px 0;color:${palette.text};font-family:${fonts.body};font-size:14px;line-height:1.7;white-space:pre-line;text-align:${align};">${escapeHtml(input.signature)}</p>` : ""}
    </td></tr>
    <tr><td style="padding:26px 24px 30px 24px;border-top:1px solid ${palette.line};background:${palette.card};text-align:center;">
      <div style="color:${palette.gold};font-family:${fonts.heading};font-size:15px;letter-spacing:0.04em;">${escapeHtml(companyInfo.name)}</div>
      <div style="margin-top:8px;color:${palette.muted};font-family:${fonts.body};font-size:12px;line-height:1.9;">
        <span style="color:${palette.muted};">${escapeHtml(companyInfo.address)}</span><br />
        <a href="${escapeHtml(companyInfo.phoneHref)}" dir="ltr" style="color:${palette.muted};text-decoration:none;">${escapeHtml(companyInfo.phoneDisplay)}</a>
        &nbsp;&middot;&nbsp;
        <a href="${escapeHtml(companyInfo.emailHref)}" style="color:${palette.muted};text-decoration:none;">${escapeHtml(companyInfo.emailDisplay)}</a><br />
        <a href="${escapeHtml(site)}" style="color:${palette.gold};text-decoration:none;">${escapeHtml(siteLabel)}</a>
      </div>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

/**
 * Turns a plain-text e-mail into the shared layout, so e-mails that only have
 * a text version still look like the rest: "Label: value" lines become a
 * detail table, a line that is only a link becomes the button (the line
 * before it, ending in ":", becomes its label).
 */
export function renderTextEmail(subject: string, text: string) {
  const locale = /[؀-ۿ]/u.test(text) ? "ar" : "de";
  const paragraphs: string[] = [];
  const rows: EmailRow[] = [];
  let primaryAction: { href: string; label: string } | undefined;
  let greeting: string | undefined;

  for (const block of text.replace(/\r\n/g, "\n").split(/\n{2,}/u)) {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    const kept: string[] = [];
    lines.forEach((line, index) => {
      const url = line.match(/^https?:\/\/\S+$/u)?.[0];
      if (url && !primaryAction) {
        const previous = kept[kept.length - 1];
        const label = previous?.endsWith(":") ? kept.pop()!.slice(0, -1) : "Öffnen";
        primaryAction = { href: url, label };
        return;
      }
      const pair = line.match(/^([^:]{2,40}):\s+(.+)$/u);
      if (pair && !/^https?$/iu.test(pair[1])) {
        rows.push({ label: pair[1], value: pair[2] });
        return;
      }
      if (index === 0 && paragraphs.length === 0 && !greeting && /,$/u.test(line) && line.length < 60) {
        greeting = line;
        return;
      }
      kept.push(line);
    });
    if (kept.length) paragraphs.push(kept.join("\n"));
  }

  // A closing company name repeats the footer.
  if (paragraphs.length && /^(Gold\s?Helwah|GoldHelwah GmbH)$/iu.test(paragraphs[paragraphs.length - 1])) {
    paragraphs.pop();
  }

  return renderEmailLayout({ greeting, locale, paragraphs, preheader: paragraphs[0], primaryAction, rows, title: subject });
}
