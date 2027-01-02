import test from "node:test";
import assert from "node:assert/strict";
import { notificationTarget } from "./notification-target.ts";
import type { NotificationRecord } from "../../services/notifications-api.ts";

function notif(type: string, data: Record<string, unknown> | null = null): NotificationRecord {
  return { id: "n1", type, title: "", body: "", data, isRead: false, createdAt: "" };
}

test("an order notification opens that order, in the right portal", () => {
  const n = notif("ORDER_UPDATE", { subType: "COMPANY_NEW_ORDER", orderId: "o-1", companyId: "c-1" });
  assert.equal(notificationTarget(n, "company"), "/company/orders?order=o-1");
  assert.equal(notificationTarget(n, "admin"), "/orders/o-1");
});

test("a cancelled-order notification lands on the same order", () => {
  const toCompany = notif("ORDER_UPDATE", { subType: "COMPANY_ORDER_CANCELLED", orderId: "o-2" });
  assert.equal(notificationTarget(toCompany, "company"), "/company/orders?order=o-2");

  const toAdmin = notif("ORDER_UPDATE", { subType: "ADMIN_ORDER_CANCELLED", orderId: "o-2" });
  assert.equal(notificationTarget(toAdmin, "admin"), "/orders/o-2");
});

test("an order id is escaped rather than pasted into the query string", () => {
  assert.equal(
    notificationTarget(notif("ORDER_UPDATE", { orderId: "a b&c=d" }), "company"),
    "/company/orders?order=a%20b%26c%3Dd"
  );
});

test("the order wins over the company, so a new order never opens a profile page", () => {
  const n = notif("ORDER_UPDATE", { orderId: "o-3", companyId: "c-9" });
  assert.equal(notificationTarget(n, "admin"), "/orders/o-3");
});

test("a product notification opens the product for an admin, the catalog for a company", () => {
  const n = notif("PRODUCT_APPROVED", { productId: "p-1" });
  assert.equal(notificationTarget(n, "admin"), "/products/p-1");
  assert.equal(notificationTarget(n, "company"), "/company/products");
});

test("admin-only screens are never offered to a company account", () => {
  for (const n of [
    notif("JOIN_REQUEST_NEW", { name: "x" }),
    notif("NEW_REVIEW", { reviewId: "r-1" }),
    notif("COMPANY_APPROVED", { email: "a@b.c" }),
    notif("SERVICE_PROVIDER_APPROVED", {}),
    notif("GENERAL", { companyId: "c-1" }),
  ]) {
    assert.equal(notificationTarget(n, "company"), null, n.type);
  }
});

test("applications, reviews and providers fall back to their admin list", () => {
  assert.equal(notificationTarget(notif("JOIN_REQUEST_NEW", { name: "x" }), "admin"), "/join-requests");
  assert.equal(notificationTarget(notif("COMPANY_REJECTED", {}), "admin"), "/join-requests");
  assert.equal(notificationTarget(notif("NEW_REVIEW", { reviewId: "r-1" }), "admin"), "/reviews");
  assert.equal(notificationTarget(notif("SERVICE_PROVIDER_APPROVED", {}), "admin"), "/consultants");
  assert.equal(notificationTarget(notif("GENERAL", { companyId: "c-1" }), "admin"), "/companies/c-1");
});

test("a notification pointing at nothing we can open stays unclickable", () => {
  assert.equal(notificationTarget(notif("WEATHER_ALERT", { message: "rain" }), "admin"), null);
  assert.equal(notificationTarget(notif("GENERAL", null), "admin"), null);
  assert.equal(notificationTarget(notif("GENERAL", {}), "company"), null);
  assert.equal(
    notificationTarget(notif("ORDER_UPDATE", { orderId: "   " }), "admin"),
    null,
    "a blank id is no id"
  );
  assert.equal(
    notificationTarget(notif("ORDER_UPDATE", { orderId: 12 }), "admin"),
    null,
    "a non-string id is no id"
  );
});
