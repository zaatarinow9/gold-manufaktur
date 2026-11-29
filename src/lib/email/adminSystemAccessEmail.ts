import "server-only";

import { renderEmailLayout } from "@/lib/email/layout";
import { companyInfo } from "@/lib/site";

type AdminSystemAccessEmailInput = {
  expiresAt?: string;
  link: string;
};

function formatExpiry(value?: string) {
  const normalized = value?.trim() ?? "";

  if (!normalized) {
    return "";
  }

  const parsed = Date.parse(normalized);

  if (Number.isNaN(parsed)) {
    return "";
  }

  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(parsed));
}

export function buildAdminSystemAccessEmail(
  input: AdminSystemAccessEmailInput
) {
  const subject = "Systemzugriff aktualisiert – Gold Helwah";
  const expiresAtLabel = formatExpiry(input.expiresAt);
  const expiryLine = expiresAtLabel
    ? `Der Link ist bis ${expiresAtLabel} gültig.`
    : "Der Link bleibt gültig, bis er erneut aktualisiert oder deaktiviert wird.";
  const text = [
    "Guten Tag,",
    "",
    "der direkte Zugriffslink wurde aktualisiert.",
    expiryLine,
    "",
    "Neuer Zugriffslink:",
    input.link,
    "",
    "Falls die Schaltfläche in Ihrer Mail-App nicht angezeigt wird, können Sie den Link direkt in den Browser kopieren.",
    "",
    "Rückfragen:",
    companyInfo.emailDisplay,
    companyInfo.phoneDisplay,
  ].join("\n");

  const html = renderEmailLayout({
    eyebrow: "Gold Helwah",
    footnote: `Rückfragen an ${companyInfo.emailDisplay} oder ${companyInfo.phoneDisplay}.`,
    greeting: "Guten Tag,",
    linkFallbackLabel: "Falls die Schaltfläche nicht angezeigt wird, öffnen Sie diesen Link:",
    locale: "de",
    paragraphs: ["der direkte Zugriffslink wurde aktualisiert.", expiryLine],
    preheader: "Der direkte Zugriffslink wurde aktualisiert.",
    primaryAction: { href: input.link, label: "Zugriff aufrufen" },
    title: "Systemzugriff aktualisiert",
  });

  return {
    html,
    subject,
    text,
  };
}
