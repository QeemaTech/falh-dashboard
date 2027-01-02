import { http } from "./http";
import type { AdminProduct } from "./admin-api";
import type { CompanyQuota } from "./products-api";

type ApiResponse<T> = { success: boolean; data: T; meta?: unknown };

export type CompanyProfile = {
  id: string;
  name: string;
  logo?: string | null;
  description?: string | null;
  city: string;
  address?: string | null;
  phone: string;
  whatsappNumber?: string | null;
  emailPublic?: string | null;
  maxProducts: number;
  allowedCategories?: Array<{ id: string; nameAr?: string; nameEn?: string }>;
  productsCount: number;
  displayDays: number;
  listingExpiresAt?: string | null;
  listingActive: boolean;
  status: string;
  applicantName?: string | null;
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
  loginEmail?: string | null;
  accountName?: string | null;
};

export type CompanyDashboard = {
  company: CompanyProfile;
  quota: CompanyQuota;
  products: {
    total: number;
    active: number;
    pending: number;
    rejected: number;
    draft: number;
    sold: number;
    expired: number;
  };
  recentProducts: AdminProduct[];
};

export async function fetchCompanyProfile() {
  const { data } = await http.get<ApiResponse<CompanyProfile>>("/company/me");
  return data.data;
}

export async function uploadCompanyLogoApi(file: File) {
  const formData = new FormData();
  formData.append("logo", file);
  const { data } = await http.post<ApiResponse<CompanyProfile>>("/company/me/logo", formData);
  return data.data;
}

export async function fetchCompanyDashboard() {
  const { data } = await http.get<ApiResponse<CompanyDashboard>>("/company/dashboard");
  return data.data;
}

export type CompanyOrderStatus = "PENDING" | "CONFIRMED" | "PREPARING" | "DELIVERED" | "CANCELLED";

export type CompanyOrderItem = {
  id: string;
  productId: string | null;
  /** The name the line was bought under; it never changes if the product is renamed. */
  title: string;
  /** The current localized product name, or null when the product is gone. */
  currentTitle: string | null;
  image: string | null;
  price: number;
  quantity: number;
  unit: string;
  lineTotal: number;
};

export type CompanyOrder = {
  id: string;
  status: CompanyOrderStatus;
  paymentMethod: string;
  isPaid: boolean;
  itemsCount: number;
  /** Only this company's lines — never the order-wide total. */
  companyTotal: number;
  customer: { id: string; name: string; phone?: string | null } | null;
  /** Who pulled the order back, when it is CANCELLED. null on every other status. */
  cancelledBy: "CUSTOMER" | "ADMIN" | "UNKNOWN" | null;
  cancelledAt: string | null;
  items: CompanyOrderItem[];
  createdAt: string;
  updatedAt: string;
};

export type CompanyOrderDetail = CompanyOrder & {
  notes: string | null;
  /** Free text the customer optionally left when cancelling. */
  cancelReason: string | null;
  address: {
    id: string;
    label: string | null;
    city: string | null;
    street: string | null;
    district: string | null;
    lat: number | null;
    lng: number | null;
  } | null;
  statusHistory: Array<{ status: CompanyOrderStatus; note: string | null; createdAt: string }>;
};

export type CompanyOrderStats = {
  total: number;
  byStatus: Record<CompanyOrderStatus, number>;
  deliveredRevenue: number;
};

type PaginationMeta = { page?: number; limit?: number; total?: number; totalPages?: number };

export async function fetchCompanyOrders(params: {
  page: number;
  limit: number;
  status?: CompanyOrderStatus;
  search?: string;
  sortBy?: "createdAt" | "updatedAt" | "total";
  sortOrder?: "asc" | "desc";
}) {
  const { data } = await http.get<{ success: boolean; data: CompanyOrder[]; meta?: PaginationMeta }>(
    "/company/orders",
    { params }
  );
  return { items: data.data, meta: data.meta };
}

export async function fetchCompanyOrderStats() {
  const { data } = await http.get<ApiResponse<CompanyOrderStats>>("/company/orders/stats");
  return data.data;
}

export async function fetchCompanyOrder(orderId: string) {
  const { data } = await http.get<ApiResponse<CompanyOrderDetail>>(`/company/orders/${orderId}`);
  return data.data;
}
