import { NextResponse } from "next/server";

import { getAdminSessionContext } from "@/lib/admin/auth";
import { isAdminDecoyEnabled } from "@/lib/db/adminDecoy";
import {
  INQUIRY_ATTACHMENT_MAX_TOTAL_BYTES,
  sendInquiryReply,
  validateReplyFiles,
} from "@/lib/db/inquiryReplies";
import { getContentLength, hasTrustedOrigin } from "@/lib/security/http";

const MAX_BODY_BYTES = INQUIRY_ATTACHMENT_MAX_TOTAL_BYTES + 256 * 1024;

/** Sends a reply written in the dashboard to the customer of an inquiry. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ error: "FORBIDDEN", ok: false }, { status: 403 });
  }

  const contentLength = getContentLength(request.headers);
  if (contentLength !== null && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "FILES_TOO_LARGE", ok: false }, { status: 413 });
  }

  const session = await getAdminSessionContext();
  if (session.state === "anonymous" || !session.authUserId) {
    return NextResponse.json({ error: "UNAUTHORIZED", ok: false }, { status: 401 });
  }
  if (
    session.state !== "authenticated" ||
    !session.user ||
    !["super_admin", "admin", "customer_service"].includes(session.user.role)
  ) {
    return NextResponse.json({ error: "FORBIDDEN", ok: false }, { status: 403 });
  }

  if (await isAdminDecoyEnabled()) {
    return NextResponse.json({ error: "UNAVAILABLE", ok: false }, { status: 423 });
  }

  const { id } = await params;
  const formData = await request.formData();
  const subject = String(formData.get("subject") ?? "").trim().slice(0, 200);
  const body = String(formData.get("body") ?? "").trim().slice(0, 10000);
  const files = formData.getAll("files").filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (!subject || !body) {
    return NextResponse.json({ error: "MISSING_FIELDS", ok: false }, { status: 400 });
  }

  const fileError = validateReplyFiles(files);
  if (fileError) {
    return NextResponse.json({ error: fileError, ok: false }, { status: 400 });
  }

  const result = await sendInquiryReply({
    body,
    files,
    inquiryId: id,
    senderId: session.authUserId,
    senderName: session.user.name,
    subject,
  });

  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
