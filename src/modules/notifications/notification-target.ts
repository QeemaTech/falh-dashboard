import type { NotificationRecord } from "../../services/notifications-api";

/**
 * Which portal the reader is in. A company and an admin can receive the same
 * notification but must land on different screens: the company on its own order
 * drawer, the admin on the full admin detail page.
 */
export type NotificationAudience = "admin" | "company";

function str(data: Record<string, unknown>, key: string): string | null {
  const value = data[key];
  return typeof value === "string" && value.trim() ? value : null;
}

/**
 * Where a notification should take its reader, or null when it points at
 * nothing this portal has a screen for. Returning null is meaningful: the row
 * stays unclickable instead of dumping the reader on an unrelated page.
 *
 * Ids are matched before types, so a notification that names a specific order or
 * product opens that one rather than its list.
 */
export function notificationTarget(
  notification: NotificationRecord,
  audience: NotificationAudience
): string | null {
  const data = (notification.data || {}) as Record<string, unknown>;
  const type = notification.type || "";

  const orderId = str(data, "orderId");
  if (orderId) {
    // The company portal has no standalone order page — its list opens the order
    // in a drawer — so the id rides in the query string instead of the path.
    return audience === "company"
      ? `/company/orders?order=${encodeURIComponent(orderId)}`
      : `/orders/${orderId}`;
  }

  const productId = str(data, "productId");
  if (productId) {
    // A company cannot open the admin product page, but its own catalog is the
    // screen it would act on anyway.
    return audience === "company" ? "/company/products" : `/products/${productId}`;
  }

  if (audience === "company") {
    // Everything below is an admin-only screen. A company account has no route
    // for any of it, so it gets nothing rather than a 404.
    return null;
  }

  // Join and company applications carry no id in the notification payload, so
  // the type is all we have: the list is the right landing place.
  if (type.startsWith("JOIN_REQUEST_") || type.startsWith("COMPANY_")) return "/join-requests";

  if (type === "NEW_REVIEW" || str(data, "reviewId")) return "/reviews";

  if (type.startsWith("SERVICE_PROVIDER_")) return "/consultants";

  const companyId = str(data, "companyId");
  if (companyId) return `/companies/${companyId}`;

  return null;
}
