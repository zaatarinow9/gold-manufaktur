"use client";

import clsx from "clsx";
import { FileText, LoaderCircle, Paperclip, Send, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { AdminButton } from "@/components/admin/AdminButton";
import { AdminDrawer } from "@/components/admin/AdminDrawer";
import { AdminInput } from "@/components/admin/AdminInput";
import { AdminTextarea } from "@/components/admin/AdminTextarea";
import type { CustomerInquiryRecord } from "@/lib/db/inquiries";

const MAX_FILES = 5;
const MAX_TOTAL_BYTES = 4 * 1024 * 1024;

const defaultSubjects: Record<string, string> = {
  ar: "ردّنا على استفسارك – GoldHelwah",
  de: "Ihre Anfrage bei GoldHelwah",
  en: "Your enquiry at GoldHelwah",
  fr: "Votre demande chez GoldHelwah",
  ku: "Daxwaza we li GoldHelwah",
  tr: "GoldHelwah talebiniz hakkında",
};

const greetings: Record<string, (name: string) => string> = {
  ar: (name) => `مرحباً ${name}،\n\n`,
  de: (name) => `Guten Tag ${name},\n\n`,
  en: (name) => `Hello ${name},\n\n`,
  fr: (name) => `Bonjour ${name},\n\n`,
  ku: (name) => `Silav ${name},\n\n`,
  tr: (name) => `Merhaba ${name},\n\n`,
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type ReplyComposerProps = {
  inquiry: CustomerInquiryRecord | null;
  onClose: () => void;
  onSent: (message: string, ok: boolean) => void;
};

/**
 * Writes a reply to a customer inquiry and sends it by e-mail from the
 * dashboard: subject, message and up to five files. The subject and greeting
 * start in the customer's language.
 */
export function ReplyComposer({ inquiry, onClose, onSent }: ReplyComposerProps) {
  if (!inquiry) return null;
  return <ReplyComposerForm key={inquiry.id} inquiry={inquiry} onClose={onClose} onSent={onSent} />;
}

function ReplyComposerForm({
  inquiry,
  onClose,
  onSent,
}: Omit<ReplyComposerProps, "inquiry"> & { inquiry: CustomerInquiryRecord }) {
  const t = useTranslations("Admin.inquiryReply");
  const locale = inquiry.locale in defaultSubjects ? inquiry.locale : "de";
  const productName = inquiry.productSnapshot?.name ?? "";
  const [subject, setSubject] = useState(
    productName ? `${defaultSubjects[locale]} · ${productName}` : defaultSubjects[locale]
  );
  const [body, setBody] = useState(greetings[locale](inquiry.customerName || ""));
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);

  const addFiles = (incoming: FileList | File[]) => {
    const next = [...files, ...Array.from(incoming)].slice(0, MAX_FILES);
    if (next.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_BYTES) {
      setError(t("errors.FILES_TOO_LARGE"));
      return;
    }
    setError(null);
    setFiles(next);
  };

  const send = async () => {
    if (!subject.trim() || !body.trim()) {
      setError(t("errors.MISSING_FIELDS"));
      return;
    }
    setSending(true);
    setError(null);
    const formData = new FormData();
    formData.set("subject", subject.trim());
    formData.set("body", body.trim());
    files.forEach((file) => formData.append("files", file));

    try {
      const response = await fetch(`/api/admin/inquiries/${inquiry.id}/reply`, { body: formData, method: "POST" });
      const result = (await response.json().catch(() => null)) as { error?: string; ok?: boolean } | null;
      if (!result?.ok) {
        const key = result?.error && t.has(`errors.${result.error}`) ? `errors.${result.error}` : "errors.generic";
        setError(t(key));
        setSending(false);
        return;
      }
      onSent(t("sent", { email: inquiry.customerEmail }), true);
    } catch {
      setError(t("errors.generic"));
      setSending(false);
    }
  };

  return (
    <AdminDrawer
      open
      onClose={sending ? () => undefined : onClose}
      title={t("title")}
      description={t("description", { name: inquiry.customerName || inquiry.customerEmail })}
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <p className="text-xs text-muted">{t("limits", { count: MAX_FILES, size: "4 MB" })}</p>
          <div className="flex gap-2">
            <AdminButton variant="ghost" onClick={onClose} disabled={sending}>
              {t("cancel")}
            </AdminButton>
            <AdminButton variant="primary" onClick={send} disabled={sending}>
              {sending ? <LoaderCircle className="animate-spin" /> : <Send />}
              {sending ? t("sending") : t("send")}
            </AdminButton>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="rounded-[0.85rem] border border-white/[0.07] bg-white/[0.03] px-4 py-3 text-sm">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-muted">{t("to")}</span>
            <bdi className="font-medium text-foreground">{inquiry.customerEmail}</bdi>
          </div>
          {productName ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-muted">
              <span>{t("about")}</span>
              <span className="text-foreground">{productName}</span>
            </div>
          ) : null}
        </div>

        <AdminInput
          id="reply-subject"
          label={t("subject")}
          value={subject}
          maxLength={200}
          onChange={(event) => setSubject(event.target.value)}
        />

        <AdminTextarea
          id="reply-body"
          label={t("message")}
          value={body}
          rows={10}
          dir="auto"
          onChange={(event) => setBody(event.target.value)}
        />

        {inquiry.message ? (
          <details className="rounded-[0.85rem] border border-white/[0.07] px-4 py-3 text-sm">
            <summary className="cursor-pointer text-muted">{t("original")}</summary>
            <p className="mt-2 whitespace-pre-line leading-6 text-foreground [overflow-wrap:anywhere]">{inquiry.message}</p>
          </details>
        ) : null}

        <div>
          <p className="admin-label">{t("attachments")}</p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              addFiles(event.dataTransfer.files);
            }}
            disabled={files.length >= MAX_FILES || sending}
            className={clsx(
              "mt-2 flex w-full flex-col items-center justify-center gap-1.5 rounded-[0.85rem] border border-dashed px-4 py-6 text-sm transition",
              dragging ? "border-gold bg-gold/[0.08] text-foreground" : "border-white/15 text-muted hover:border-gold/50 hover:text-foreground",
              files.length >= MAX_FILES && "cursor-not-allowed opacity-50"
            )}
          >
            <Paperclip className="h-5 w-5 text-gold-soft" />
            <span>{t("dropHint")}</span>
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(event) => {
              if (event.target.files) addFiles(event.target.files);
              event.target.value = "";
            }}
          />

          {files.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="flex items-center gap-3 rounded-[0.75rem] border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-sm"
                >
                  <FileText className="h-4 w-4 shrink-0 text-gold-soft" />
                  <span className="min-w-0 flex-1 truncate text-foreground">{file.name}</span>
                  <span className="shrink-0 text-xs text-muted">{formatBytes(file.size)}</span>
                  <button
                    type="button"
                    aria-label={t("removeFile", { name: file.name })}
                    onClick={() => setFiles((current) => current.filter((_, position) => position !== index))}
                    className="shrink-0 rounded-full p-1 text-muted transition hover:bg-white/10 hover:text-foreground"
                    disabled={sending}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
              <li className="text-end text-xs text-muted">{formatBytes(totalBytes)} / 4 MB</li>
            </ul>
          ) : null}
        </div>

        {error ? (
          <p role="alert" className="admin-notice" data-tone="error">
            {error}
          </p>
        ) : null}
      </div>
    </AdminDrawer>
  );
}
