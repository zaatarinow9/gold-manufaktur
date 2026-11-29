import { getPublicTrackingStageFromStatus } from "@/lib/orderTracking/publicStages";
import { getAdminSessionContext } from "@/lib/admin/auth";
import { orderNotificationSchema } from "@/lib/admin/tracking";
import { isAdminDecoyEnabled } from "@/lib/db/adminDecoy";
import { getSiteBaseUrl } from "@/lib/db/siteSettings";
import { getScopedOrderDetail } from "@/lib/db/orders";
import { sendTransactionalEmail } from "@/lib/email/service";
import { getContentLength, hasTrustedOrigin } from "@/lib/security/http";

type AdminOrderNotifyRouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(
  request: Request,
  context: AdminOrderNotifyRouteContext
) {
  const { id } = await context.params;

  if (!hasTrustedOrigin(request)) {
    return Response.json({ error: "FORBIDDEN", success: false }, { status: 403 });
  }

  const contentLength = getContentLength(request.headers);

  if (contentLength !== null && contentLength > 16 * 1024) {
    return Response.json(
      { error: "PAYLOAD_TOO_LARGE", success: false },
      { status: 413 }
    );
  }

  const session = await getAdminSessionContext();

  if (session.state === "anonymous") {
    return Response.json({ error: "UNAUTHORIZED", success: false }, { status: 401 });
  }

  if (session.state !== "authenticated" || !session.user) {
    return Response.json({ error: "FORBIDDEN", success: false }, { status: 403 });
  }

  if (await isAdminDecoyEnabled()) {
    return Response.json(
      { error: "SYNC_UNAVAILABLE", success: false },
      { status: 423 }
    );
  }

  const order = await getScopedOrderDetail(session.user, id);

  if (!order) {
    return Response.json({ error: "ORDER_NOT_FOUND", success: false }, { status: 404 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON", success: false }, { status: 400 });
  }

  const result = orderNotificationSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      {
        error: "INVALID_INPUT",
        fieldErrors: result.error.flatten().fieldErrors,
        success: false,
      },
      { status: 400 }
    );
  }

  if (result.data.orderId !== id || result.data.trackingNumber !== order.trackingNumber) {
    return Response.json({ error: "MISMATCHED_ORDER", success: false }, { status: 400 });
  }

  if (!order.customerEmail) {
    return Response.json(
      { error: "MISSING_CUSTOMER_EMAIL", success: false },
      { status: 400 }
    );
  }

  if (result.data.customerEmail !== order.customerEmail) {
    return Response.json({ error: "MISMATCHED_CUSTOMER", success: false }, { status: 400 });
  }

  const dispatchResult = await sendTransactionalEmail({
    metadata: {
      kind: "manual_order_notification",
      publicStage: getPublicTrackingStageFromStatus(result.data.trackingStatus),
      templateType: "public_stage_update",
      trackingNumber: order.trackingNumber,
      trackingStatus: result.data.trackingStatus,
    },
    orderId: order.id,
    recipientEmail: order.customerEmail,
    replyTo: process.env.CONTACT_RECEIVER_EMAIL?.trim() || undefined,
    subject: `Aktualisierung zu Ihrem Auftrag ${order.trackingNumber}`,
    text: [
      `Guten Tag${order.customerName ? ` ${order.customerName}` : ""},`,
      "",
      result.data.message,
      "",
      `Tracking-Status: ${result.data.trackingStatus}`,
      'Sie können Ihren Auftrag über den Menüpunkt "Auftrag verfolgen" auf unserer Website verfolgen und dort Ihre Tracking-Nummer eingeben.',
      "",
      "Auftrag verfolgen:",
      `${getSiteBaseUrl()}/de/tracking/${encodeURIComponent(order.trackingNumber)}`,
    ].join("\n"),
  });

  if (!dispatchResult.ok && !dispatchResult.fallback) {
    return Response.json(
      {
        error: "EMAIL_DELIVERY_FAILED",
        success: false,
      },
      { status: 502 }
    );
  }

  return Response.json({
    delivered: dispatchResult.delivered,
    fallback: dispatchResult.fallback,
    status: dispatchResult.status,
    success: true,
  });
}
