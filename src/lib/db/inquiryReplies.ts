import "server-only";

import { sendTransactionalEmail } from "@/lib/email/service";
import { buildInquiryReplyEmail } from "@/lib/email/inquiryReplyEmail";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const INQUIRY_ATTACHMENT_BUCKET = "inquiry-attachments";
/** Vercel accepts request bodies up to 4.5 MB, so all files together stay below that. */
export const INQUIRY_ATTACHMENT_MAX_TOTAL_BYTES = 4 * 1024 * 1024;
export const INQUIRY_ATTACHMENT_MAX_FILES = 5;
const blockedExtensions = /\.(exe|bat|cmd|com|msi|scr|js|vbs|ps1|sh|jar|apk)$/i;

export type InquiryReplyAttachment = {
  contentType: string;
  name: string;
  path: string;
  size: number;
  url?: string;
};

export type InquiryReplyRecord = {
  attachments: InquiryReplyAttachment[];
  body: string;
  createdAt: string;
  deliveryStatus: "failed" | "pending" | "sent" | "skipped";
  errorMessage: string;
  id: string;
  inquiryId: string;
  sentByName: string;
  subject: string;
};

type ReplyRow = {
  attachments: unknown;
  body: string;
  created_at: string;
  delivery_status: InquiryReplyRecord["deliveryStatus"];
  error_message: string | null;
  id: string;
  inquiry_id: string;
  sent_by_name: string | null;
  subject: string;
};

type InquiryRow = {
  customer_email: string | null;
  customer_name: string | null;
  id: string;
  locale: string | null;
  product_snapshot: { name?: string } | null;
};

// The generated types do not cover these tables; keep the casts in one place.
function db() {
  return createSupabaseAdminClient() as unknown as {
    from: (table: string) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
    storage: ReturnType<typeof createSupabaseAdminClient>["storage"];
  };
}

function parseAttachments(value: unknown): InquiryReplyAttachment[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const record = entry as Record<string, unknown>;
    if (typeof record.path !== "string" || typeof record.name !== "string") return [];
    return [
      {
        contentType: typeof record.contentType === "string" ? record.contentType : "application/octet-stream",
        name: record.name,
        path: record.path,
        size: typeof record.size === "number" ? record.size : 0,
      },
    ];
  });
}

export function validateReplyFiles(files: File[]): string | null {
  if (files.length > INQUIRY_ATTACHMENT_MAX_FILES) return "TOO_MANY_FILES";
  const total = files.reduce((sum, file) => sum + file.size, 0);
  if (total > INQUIRY_ATTACHMENT_MAX_TOTAL_BYTES) return "FILES_TOO_LARGE";
  if (files.some((file) => blockedExtensions.test(file.name))) return "FILE_TYPE_NOT_ALLOWED";
  return null;
}

/** Replies grouped by inquiry, oldest first, with short-lived links to their files. */
export async function listInquiryReplies(inquiryIds: string[]) {
  const result = new Map<string, InquiryReplyRecord[]>();
  if (inquiryIds.length === 0) return result;

  const client = db();
  const { data, error } = await client
    .from("customer_inquiry_replies")
    .select("*")
    .in("inquiry_id", inquiryIds)
    .order("created_at", { ascending: true });

  if (error) {
    console.error(`[inquiryReplies] list: ${error.message}`);
    return result;
  }

  const rows = (data ?? []) as ReplyRow[];
  const paths = rows.flatMap((row) => parseAttachments(row.attachments).map((file) => file.path));
  const signed = new Map<string, string>();

  if (paths.length > 0) {
    const { data: urls } = await client.storage.from(INQUIRY_ATTACHMENT_BUCKET).createSignedUrls(paths, 60 * 60);
    for (const entry of urls ?? []) {
      if (entry.path && entry.signedUrl) signed.set(entry.path, entry.signedUrl);
    }
  }

  for (const row of rows) {
    const list = result.get(row.inquiry_id) ?? [];
    list.push({
      attachments: parseAttachments(row.attachments).map((file) => ({ ...file, url: signed.get(file.path) })),
      body: row.body,
      createdAt: row.created_at,
      deliveryStatus: row.delivery_status,
      errorMessage: row.error_message ?? "",
      id: row.id,
      inquiryId: row.inquiry_id,
      sentByName: row.sent_by_name ?? "",
      subject: row.subject,
    });
    result.set(row.inquiry_id, list);
  }

  return result;
}

function safeFileName(name: string) {
  const cleaned = name.normalize("NFKD").replace(/[^\w.\-]+/g, "-").replace(/-+/g, "-").slice(-80);
  return cleaned || "datei";
}

/**
 * Sends a reply to the customer by e-mail (with the files attached), keeps a
 * copy with the inquiry and marks the inquiry as replied.
 */
export async function sendInquiryReply(input: {
  body: string;
  files: File[];
  inquiryId: string;
  senderId: string;
  senderName: string;
  subject: string;
}) {
  const client = db();
  const { data: inquiry, error: inquiryError } = await client
    .from("customer_inquiries")
    .select("id, customer_email, customer_name, locale, product_snapshot")
    .eq("id", input.inquiryId)
    .maybeSingle();

  if (inquiryError || !inquiry) {
    return { error: "INQUIRY_NOT_FOUND", ok: false as const };
  }

  const row = inquiry as InquiryRow;
  const recipient = row.customer_email?.trim() ?? "";
  if (!recipient) {
    return { error: "NO_CUSTOMER_EMAIL", ok: false as const };
  }

  const uploaded: Array<InquiryReplyAttachment & { content: Buffer }> = [];
  for (const file of input.files) {
    const content = Buffer.from(await file.arrayBuffer());
    const path = `${row.id}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
    const contentType = file.type || "application/octet-stream";
    const { error } = await client.storage
      .from(INQUIRY_ATTACHMENT_BUCKET)
      .upload(path, content, { contentType, upsert: false });

    if (error) {
      return { error: "UPLOAD_FAILED", ok: false as const };
    }
    uploaded.push({ content, contentType, name: file.name, path, size: file.size });
  }

  const email = buildInquiryReplyEmail({
    attachmentNames: uploaded.map((file) => file.name),
    body: input.body,
    locale: row.locale ?? "de",
    productName: row.product_snapshot?.name,
    subject: input.subject,
  });

  const delivery = await sendTransactionalEmail({
    attachments: uploaded.map((file) => ({ content: file.content, contentType: file.contentType, filename: file.name })),
    html: email.html,
    logMetadata: { inquiryId: row.id, templateType: "inquiry_reply" },
    recipientEmail: recipient,
    replyTo: process.env.CONTACT_RECEIVER_EMAIL?.trim() || undefined,
    subject: input.subject,
    text: email.text,
  });

  const deliveryStatus = delivery.status;
  await client.from("customer_inquiry_replies").insert({
    attachments: uploaded.map(({ content: _content, ...file }) => file), // eslint-disable-line @typescript-eslint/no-unused-vars
    body: input.body,
    delivery_status: deliveryStatus,
    error_message: delivery.reason ?? null,
    inquiry_id: row.id,
    sent_by: input.senderId,
    sent_by_name: input.senderName,
    subject: input.subject,
  });

  if (delivery.delivered) {
    await client
      .from("customer_inquiries")
      .update({ status: "replied", updated_at: new Date().toISOString() })
      .eq("id", row.id);
  }

  return {
    delivered: delivery.delivered,
    error: delivery.delivered ? undefined : delivery.reason ?? "NOT_DELIVERED",
    ok: delivery.delivered,
  };
}
