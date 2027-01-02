import { http } from "./http";
import type { AiSettings, AiSettingsPayload } from "../types/ai";
import type { DashboardStats, User, UserAdminDetails } from "../types/dashboard";
import type { LatestMarketData, LivestockCategory, MarketItem, MarketPagination, MarketTrend } from "../types/market";

type ApiResponse<T> = { success: boolean; data: T; message?: string; meta?: { total?: number; page?: number; limit?: number } };

export async function fetchDashboardStats(period: "today" | "week" | "month" = "month") {
  const { data } = await http.get<ApiResponse<DashboardStats>>("/admin/dashboard/stats", {
    params: { period },
  });
  return data.data;
}

export async function fetchUsers(params: {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  role?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  const { data } = await http.get<ApiResponse<User[]>>("/admin/users", { params });
  return { users: data.data, meta: data.meta };
}

export async function fetchUserDetails(userId: string) {
  const { data } = await http.get<ApiResponse<UserAdminDetails>>(`/admin/users/${userId}`);
  return data.data;
}

export async function activateUserApi(userId: string) {
  const { data } = await http.patch<ApiResponse<User>>(`/admin/users/${userId}/activate`);
  return data.data;
}

export async function suspendUserApi(userId: string) {
  const { data } = await http.patch<ApiResponse<User>>(`/admin/users/${userId}/suspend`);
  return data.data;
}

export type AdminOrderStatus = "PENDING" | "CONFIRMED" | "PREPARING" | "DELIVERED" | "CANCELLED";
export type AdminPaymentMethod = "CASH" | "MASTERCARD" | "VISA" | "APPLE_PAY";

export type AdminOrderItem = {
  id: string;
  title: string;
  price: number;
  quantity: number;
  unit?: string | null;
  product?: { id: string; images?: Array<{ path: string }> };
};

export type AdminOrderAddress = {
  label?: string | null;
  city?: string | null;
  district?: string | null;
  street?: string | null;
};

export type AdminOrderStatusHistory = {
  id: string;
  status: AdminOrderStatus;
  note?: string | null;
  createdAt: string;
};

export type AdminOrder = {
  id: string;
  status: AdminOrderStatus;
  subtotal?: number;
  discount?: number;
  deliveryFee?: number;
  total: number;
  paymentMethod?: AdminPaymentMethod;
  isPaid?: boolean;
  notes?: string | null;
  /** Set only on a CANCELLED order: when it was cancelled, by whom, and why. */
  cancelledAt?: string | null;
  cancelledById?: string | null;
  cancelReason?: string | null;
  /** False once the order is PREPARING or later — the customer can no longer cancel it. */
  canCancel?: boolean;
  createdAt: string;
  updatedAt?: string;
  user?: { id?: string; name?: string; phone?: string; email?: string };
  address?: AdminOrderAddress | null;
  items?: AdminOrderItem[];
  statusHistory?: AdminOrderStatusHistory[];
};

export type AdminBanner = {
  id: string;
  title: string;
  titleAr?: string;
  titleEn?: string;
  badgeText?: string | null;
  badgeTextAr?: string | null;
  badgeTextEn?: string | null;
  notificationTitle?: string | null;
  imagePath: string;
  companyId?: string | null;
  productId?: string | null;
  externalUrl?: string | null;
  company?: { id: string; name?: string; city?: string; status?: string; logo?: string | null } | null;
  linkType?: "company" | "product" | "url" | "multi" | string | null;
  linkValue?: string | null;
  product?: { id: string; title?: string; titleAr?: string; titleEn?: string; status?: string } | null;
  navigation?: {
    type: "company" | "product" | "url" | "multi" | "none" | string | null;
    targets?: string[];
    companyId?: string | null;
    productId?: string | null;
    url?: string | null;
    company?: { id: string; name?: string; city?: string; status?: string; logo?: string | null } | null;
    product?: { id: string; title?: string; titleAr?: string; titleEn?: string; status?: string } | null;
  };
  sortOrder: number;
  isActive: boolean;
  displayDays?: number | null;
  expiresAt?: string | null;
  createdAt: string;
};

export type AdminProduct = {
  id: string;
  title: string;
  titleAr?: string;
  titleEn?: string;
  description?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  advertiserName?: string | null;
  contactPhone?: string | null;
  whatsappNumber?: string | null;
  isFeaturedMostRequested?: boolean;
  mostRequestedSortOrder?: number;
  status: string;
  price?: number | null;
  discountPrice?: number | null;
  originalPrice?: number | null;
  quantity?: number;
  unit?: string;
  target?: string;
  city?: string;
  governorateId?: string | null;
  cityId?: string | null;
  centerId?: string | null;
  locationGovernorate?: { id: string; nameAr?: string; nameEn?: string | null; name?: string; isActive?: boolean } | null;
  locationCity?: { id: string; nameAr?: string; nameEn?: string | null; name?: string; isActive?: boolean; governorateId?: string | null } | null;
  locationCenter?: { id: string; cityId?: string; nameAr?: string; nameEn?: string | null; name?: string; isActive?: boolean } | null;
  lat?: number | null;
  lng?: number | null;
  createdAt: string;
  category?: { id: string; nameAr?: string; nameEn?: string };
  user?: { id: string; name?: string };
  company?: { id: string; name?: string };
  images?: Array<{ id: string; path: string; sortOrder?: number }>;
  fieldValues?: Array<{
    fieldId?: string;
    value?: string | null;
    fileUrl?: string | null;
    field?: {
      id: string;
      label?: string;
      labelEn?: string | null;
      fieldKey?: string;
      options?: Array<{ value?: string; label?: string; labelEn?: string }> | null;
    };
  }>;
};

export async function fetchRecentOrders() {
  const { data } = await http.get<ApiResponse<AdminOrder[]>>("/admin/orders", {
    params: { page: 1, limit: 5, sortBy: "createdAt", sortOrder: "desc" },
  });
  return data.data;
}

export async function fetchAdminOrders(params: {
  page: number;
  limit: number;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  const { data } = await http.get<ApiResponse<AdminOrder[]>>("/admin/orders", { params });
  return {
    items: data.data,
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function fetchAdminOrderById(orderId: string) {
  const { data } = await http.get<ApiResponse<AdminOrder>>(`/orders/${orderId}`);
  return data.data;
}

export async function updateAdminOrderStatusApi(orderId: string, status: AdminOrderStatus, note?: string) {
  const { data } = await http.patch<ApiResponse<AdminOrder>>(`/admin/orders/${orderId}/status`, {
    status,
    note,
  });
  return data.data;
}

export async function fetchRecentProducts() {
  const { data } = await http.get<ApiResponse<AdminProduct[]>>("/admin/products", {
    params: { page: 1, limit: 5, sortBy: "createdAt", sortOrder: "desc" },
  });
  return data.data;
}

export async function fetchAdminProducts(params: {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  const { data } = await http.get<ApiResponse<AdminProduct[]>>("/admin/products", { params });
  return {
    items: data.data,
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function reviewProductApi(
  productId: string,
  payload: { action: "APPROVE" | "REJECT"; adminNote?: string }
) {
  const { data } = await http.patch<ApiResponse<AdminProduct>>(`/admin/products/${productId}/review`, payload);
  return data.data;
}

export async function setProductMostRequestedApi(
  productId: string,
  payload: { isFeaturedMostRequested?: boolean; mostRequestedSortOrder?: number }
) {
  const { data } = await http.patch<ApiResponse<AdminProduct>>(
    `/products/${productId}/most-requested`,
    payload
  );
  return data.data;
}

export async function deleteProductApi(productId: string) {
  await http.delete(`/admin/products/${productId}`);
}

export async function uploadAdminProductImagesApi(files: File[]) {
  const formData = new FormData();
  files.forEach((file) => formData.append("images", file));
  const { data } = await http.post<ApiResponse<{ paths: string[] }>>("/admin/products/upload-images", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data.paths;
}

export type ProductFormPayload = {
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn?: string;
  advertiserName?: string;
  contactPhone: string;
  whatsappNumber: string;
  categoryId: string;
  quantity?: number;
  unit?: string;
  price?: number | null;
  discountPrice?: number | null;
  originalPrice?: number | null;
  city?: string;
  governorateId?: string;
  cityId?: string;
  centerId?: string;
  lat?: number;
  lng?: number;
  target?: "LOCAL" | "EXPORT" | null;
  images?: string[];
  companyId?: string;
  publishActive?: boolean;
  dynamicFields?: Array<{ fieldId: string; value: string; fileUrl?: string }>;
};

export async function createAdminProductApi(payload: ProductFormPayload) {
  const { data } = await http.post<ApiResponse<AdminProduct>>("/admin/products", payload);
  return data.data;
}

export async function updateAdminProductApi(productId: string, payload: Partial<ProductFormPayload> & { submitForReview?: boolean }) {
  const { data } = await http.patch<ApiResponse<AdminProduct>>(`/admin/products/${productId}`, payload);
  return data.data;
}

export async function bulkReviewProductsApi(payload: {
  productIds: string[];
  action: "APPROVE" | "REJECT";
  adminNote?: string;
}) {
  const { data } = await http.patch<ApiResponse<{ results: AdminProduct[]; errors: Array<{ productId: string; message: string }> }>>(
    "/admin/products/bulk-review",
    payload
  );
  return data.data;
}

export type CompanyApplication = {
  id: string;
  companyName: string;
  applicantName: string;
  phone: string;
  email?: string;
  city: string;
  description?: string;
  status: string;
  createdAt: string;
  adminNote?: string;
};

export async function fetchCompanyApplications(params: {
  page: number;
  limit: number;
  search?: string;
  status?: string;
}) {
  const { data } = await http.get<ApiResponse<CompanyApplication[]>>("/admin/company-applications", { params });
  return {
    items: data.data,
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function fetchCompanyApplicationById(applicationId: string) {
  const { data } = await http.get<ApiResponse<CompanyApplication & {
    description?: string;
    businessLicense?: string;
    commercialReg?: string;
    email?: string;
  }>>(`/admin/company-applications/${applicationId}`);
  return data.data;
}

export async function fetchServiceProvidersCount() {
  const { data } = await http.get<ApiResponse<unknown[]>>("/admin/service-providers", {
    params: { page: 1, limit: 1, sortBy: "createdAt", sortOrder: "desc" },
  });
  return Number(data.meta?.total || 0);
}

export type AdminServiceProvider = {
  id: string;
  name?: string;
  displayName?: string | null;
  type: string;
  status: string;
  city: string;
  bio?: string | null;
  contactNumber?: string | null;
  whatsappNumber?: string | null;
  whatsappLink?: string | null;
  callLink?: string | null;
  showContact?: boolean;
  specializations?: string[];
  yearsOfExperience?: number | null;
  rating?: number;
  reviewCount?: number;
  idImagePath?: string | null;
  licensePath?: string | null;
  applicationType?: string | null;
  otherTypeLabel?: string | null;
  /** Referential provider type (source of truth). `type` is the deprecated legacy value. */
  providerType?: { id: string; code: string; nameAr: string; nameEn: string; isActive: boolean; archived: boolean } | null;
  dynamicAnswers?: {
    formVersionId: string;
    formVersion: number;
    items: Array<{
      key: string;
      labelAr: string;
      labelEn: string;
      fieldType: string;
      options: Array<{ value: string; labelAr: string; labelEn: string }>;
      value: unknown;
    }>;
  } | null;
  profileImage?: string | null;
  user?: { id: string; name?: string; profileImage?: string | null };
};

export async function fetchAdminServiceProviders(params: {
  page: number;
  limit: number;
  status?: string;
  applicationType?: string;
  providerTypeId?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  const { data } = await http.get<ApiResponse<AdminServiceProvider[]>>("/admin/service-providers", { params });
  return {
    items: data.data,
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function fetchServiceProviderById(providerId: string) {
  const { data } = await http.get<ApiResponse<AdminServiceProvider>>(`/service-providers/${providerId}`);
  return data.data;
}

export async function reviewServiceProviderApi(
  providerId: string,
  action: "APPROVE" | "REJECT" | "SUSPEND",
  adminNote?: string
) {
  const { data } = await http.patch<ApiResponse<AdminServiceProvider>>(
    `/admin/service-providers/${providerId}/review`,
    { action, adminNote }
  );
  return data.data;
}

export async function setServiceProviderShowContactApi(providerId: string, showContact: boolean) {
  const { data } = await http.patch<ApiResponse<AdminServiceProvider>>(
    `/admin/service-providers/${providerId}/show-contact`,
    { showContact }
  );
  return data.data;
}

export async function uploadServiceProviderProfileImageApi(providerId: string, file: File) {
  const formData = new FormData();
  formData.append("profileImage", file);
  const { data } = await http.post<ApiResponse<AdminServiceProvider>>(
    `/admin/service-providers/${providerId}/profile-image`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data.data;
}

export type AdminCompany = {
  id: string;
  name: string;
  logo?: string | null;
  city: string;
  phone: string;
  whatsappNumber?: string | null;
  showContact?: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  rating: number;
  productsCount: number;
  revenue: number;
  maxProducts: number;
  allowedCategories?: Array<{ id: string; nameAr?: string; nameEn?: string; isActive?: boolean }>;
  displayDays?: number;
  listingExpiresAt?: string | null;
  isPartner?: boolean;
  partnerSortOrder?: number;
  createdAt: string;
  description?: string;
  commercialReg?: string;
  businessLicense?: string;
  applicantName?: string;
  email_public?: string;
  user?: { id: string; name?: string; email?: string; phone?: string; status?: string };
  joinApplication?: {
    id: string;
    status: string;
    fullName?: string;
    email?: string;
    description?: string;
    commercialReg?: string;
    businessLicense?: string;
  } | null;
};

export async function uploadAdminCompanyLogoApi(companyId: string, file: File) {
  const formData = new FormData();
  formData.append("logo", file);
  const { data } = await http.post<ApiResponse<AdminCompany>>(
    `/admin/companies/${companyId}/logo`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data.data;
}

export async function fetchAdminCompanyDetails(companyId: string) {
  const { data } = await http.get<ApiResponse<AdminCompany>>(`/admin/companies/${companyId}`);
  return data.data;
}

export async function setCompanyShowContactApi(companyId: string, showContact: boolean) {
  const { data } = await http.patch<ApiResponse<AdminCompany>>(
    `/admin/companies/${companyId}/show-contact`,
    { showContact }
  );
  return data.data;
}

export async function approveCompanyWithCredentialsApi(
  companyId: string,
  payload: {
    email: string;
    password: string;
    maxProducts: number;
    displayDays: number;
    categoryIds: string[];
    adminNote?: string;
  }
) {
  const { data } = await http.patch<
    ApiResponse<{ credentials?: { email: string; password: string } }>
  >(`/admin/companies/${companyId}/approve`, payload);
  return data.data;
}

export type AdminCreateCompanyPayload = {
  name: string;
  city: string;
  phone: string;
  email: string;
  password: string;
  maxProducts: number;
  displayDays: number;
  categoryIds: string[];
  description?: string;
  whatsappNumber?: string;
  applicantName?: string;
};

export async function createAdminCompanyApi(payload: AdminCreateCompanyPayload) {
  const { data } = await http.post<
    ApiResponse<AdminCompany & { credentials?: { email: string; password: string } }>
  >("/admin/companies", payload);
  return data.data;
}

export async function fetchAdminCompanies(params: {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  const { data } = await http.get<ApiResponse<AdminCompany[]>>("/admin/companies", { params });
  return {
    items: data.data,
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function reviewCompanyApplicationApi(
  applicationId: string,
  payload: {
    action: "APPROVE" | "REJECT";
    maxProducts?: number;
    displayDays?: number;
    categoryIds?: string[];
    email?: string;
    password?: string;
    adminNote?: string;
    companyStatus?: string;
  }
) {
  if (payload.action === "REJECT") {
    const { data } = await http.post<ApiResponse<unknown>>(`/admin/company-applications/${applicationId}/reject`, {
      adminNote: payload.adminNote,
    });
    return data;
  }
  const { data } = await http.post<ApiResponse<{ credentials?: { email: string; password: string } }>>(
    `/admin/company-applications/${applicationId}/approve`,
    {
      maxProducts: payload.maxProducts,
      displayDays: payload.displayDays,
      categoryIds: payload.categoryIds,
      email: payload.email,
      password: payload.password,
      adminNote: payload.adminNote,
      companyStatus: payload.companyStatus,
    }
  );
  return data;
}

export async function setCompanyStatusApi(
  companyId: string,
  action: "approve" | "reject" | "suspend" | "unsuspend",
  adminNote?: string
) {
  const { data } = await http.patch(`/admin/companies/${companyId}/${action}`, { adminNote });
  return data;
}

export async function assignCompanyProductLimitApi(
  companyId: string,
  payload: { maxProducts: number; displayDays?: number; categoryIds?: string[] }
) {
  const { data } = await http.patch(`/admin/companies/${companyId}/product-limit`, payload);
  return data;
}

export async function setCompanyPartnerApi(
  companyId: string,
  payload: { isPartner?: boolean; partnerSortOrder?: number }
) {
  const { data } = await http.patch(`/admin/companies/${companyId}/partner`, payload);
  return data;
}

export async function resetCompanyPasswordApi(companyId: string, newPassword?: string) {
  const { data } = await http.post<
    ApiResponse<{ companyId: string; userId: string; generatedPassword: string }>
  >(`/admin/companies/${companyId}/reset-password`, { newPassword });
  return data.data;
}

export type CompanyFinanceSummary = {
  companyId: string;
  companyName: string;
  companyStatus: string;
  city: string;
  commissionRate: number;
  ordersCount: number;
  itemsCount: number;
  grossSales: number;
  commissionAmount: number;
  netToCompany: number;
};

export type FinanceTotals = {
  grossSales: number;
  commissionAmount: number;
  netToCompany: number;
  ordersCount: number;
  companiesCount: number;
};

export type CompanyFinanceOrderItem = {
  id: string;
  title: string;
  quantity: number;
  unit: string;
  price: number;
  lineTotal: number;
};

export type CompanyFinanceOrder = {
  orderId: string;
  status: string;
  createdAt: string;
  customerName: string;
  customerPhone?: string | null;
  companyGross: number;
  commissionAmount: number;
  netToCompany: number;
  items: CompanyFinanceOrderItem[];
};

export type CompanyFinanceDetails = {
  company: {
    id: string;
    name: string;
    status: string;
    city: string;
    commissionRate: number;
    phone?: string;
    user?: { email?: string | null };
  };
  summary: CompanyFinanceSummary;
  orders: CompanyFinanceOrder[];
};

export async function fetchFinanceOverview(params?: { search?: string; status?: string }) {
  const { data } = await http.get<ApiResponse<CompanyFinanceSummary[]>>("/admin/finance/companies", {
    params,
  });
  return {
    items: data.data,
    totals: (data.meta || {}) as FinanceTotals,
  };
}

export async function fetchCompanyFinanceDetails(companyId: string) {
  const { data } = await http.get<ApiResponse<CompanyFinanceDetails>>(`/admin/finance/companies/${companyId}`);
  return data.data;
}

export async function updateCompanyCommissionApi(companyId: string, commissionRate: number) {
  const { data } = await http.patch<ApiResponse<CompanyFinanceSummary>>(
    `/admin/finance/companies/${companyId}/commission`,
    { commissionRate }
  );
  return data.data;
}

export type AdminUnit = {
  id: string;
  nameAr: string;
  nameEn?: string | null;
  symbol: string;
  sortOrder?: number;
  isActive?: boolean;
};

export type AdminCategory = {
  id: string;
  nameAr?: string;
  nameEn?: string;
  image?: string | null;
  sortOrder?: number;
  allowsAdvertisement?: boolean;
  requiresGovernorate?: boolean;
  requiresCityAndCenter?: boolean;
  isActive?: boolean;
  units?: AdminUnit[];
  unitIds?: string[];
};

export type DynamicFieldType =
  | "TEXT"
  | "NUMBER"
  | "DATE"
  | "SELECT"
  | "RADIO"
  | "FILE"
  | "BOOLEAN"
  | "TEXTAREA";

export type DynamicFieldInputMode = "OPTIONS" | "VALUE";

export type DynamicField = {
  id: string;
  categoryId: string;
  label: string;
  labelAr?: string;
  labelEn?: string;
  fieldKey: string;
  fieldType: DynamicFieldType;
  /** OPTIONS = choose from options; VALUE = free typed input */
  inputMode?: DynamicFieldInputMode;
  placeholder?: string;
  placeholderAr?: string;
  placeholderEn?: string;
  helpText?: string;
  helpTextAr?: string;
  helpTextEn?: string;
  isRequired: boolean;
  isActive: boolean;
  showInFilter?: boolean;
  sortOrder: number;
  options?: unknown;
  validation?: unknown;
};

export async function uploadAdminCategoryImageApi(file: File) {
  const formData = new FormData();
  formData.append("image", file);
  const { data } = await http.post<ApiResponse<{ path: string }>>("/admin/categories/upload-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data.path;
}

export async function fetchAdminCategories(params?: {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  const { data } = await http.get<ApiResponse<AdminCategory[]>>("/admin/categories", {
    params: { page: 1, limit: 20, sortBy: "sortOrder", sortOrder: "asc", ...(params || {}) },
  });
  return {
    items: Array.isArray(data.data) ? data.data : [],
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function createAdminCategoryApi(payload: {
  nameAr: string;
  nameEn?: string;
  image?: string | null;
  sortOrder?: number;
  allowsAdvertisement: boolean;
  requiresGovernorate?: boolean;
  requiresCityAndCenter?: boolean;
  isActive?: boolean;
  unitIds?: string[];
}) {
  const { data } = await http.post<ApiResponse<AdminCategory>>("/admin/categories", payload);
  return data.data;
}

export async function updateAdminCategoryApi(
  categoryId: string,
  payload: Partial<{
    nameAr: string;
    nameEn: string;
    image: string | null;
    sortOrder: number;
    allowsAdvertisement: boolean;
    requiresGovernorate: boolean;
    requiresCityAndCenter: boolean;
    isActive: boolean;
    unitIds: string[];
  }>
) {
  const { data } = await http.patch<ApiResponse<AdminCategory>>(`/admin/categories/${categoryId}`, payload);
  return data.data;
}

export async function deleteAdminCategoryApi(categoryId: string) {
  await http.delete(`/admin/categories/${categoryId}`);
}

export async function fetchAdminUnits(params?: {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  const { data } = await http.get<ApiResponse<AdminUnit[]>>("/admin/units", {
    params: { page: 1, limit: 100, sortBy: "sortOrder", sortOrder: "asc", ...(params || {}) },
  });
  return {
    items: Array.isArray(data.data) ? data.data : [],
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function createAdminUnitApi(payload: {
  nameAr: string;
  nameEn?: string;
  symbol: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  const { data } = await http.post<ApiResponse<AdminUnit>>("/admin/units", payload);
  return data.data;
}

export async function updateAdminUnitApi(
  unitId: string,
  payload: Partial<{
    nameAr: string;
    nameEn: string | null;
    symbol: string;
    sortOrder: number;
    isActive: boolean;
  }>
) {
  const { data } = await http.patch<ApiResponse<AdminUnit>>(`/admin/units/${unitId}`, payload);
  return data.data;
}

export async function deleteAdminUnitApi(unitId: string) {
  await http.delete(`/admin/units/${unitId}`);
}

export type AdminCityCenter = {
  id: string;
  cityId: string;
  nameAr: string;
  nameEn?: string | null;
  name?: string;
  sortOrder?: number;
  isActive?: boolean;
};

export type AdminGovernorate = {
  id: string;
  nameAr: string;
  nameEn?: string | null;
  name?: string;
  sortOrder?: number;
  isActive?: boolean;
  cities?: AdminCity[];
};

export type AdminCity = {
  id: string;
  governorateId?: string | null;
  nameAr: string;
  nameEn?: string | null;
  name?: string;
  sortOrder?: number;
  isActive?: boolean;
  governorate?: AdminGovernorate | null;
  centers?: AdminCityCenter[];
};

export async function fetchAdminGovernorates(params?: {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  const { data } = await http.get<ApiResponse<AdminGovernorate[]>>("/admin/governorates", {
    params: { page: 1, limit: 50, sortBy: "sortOrder", sortOrder: "asc", ...(params || {}) },
  });
  return {
    items: Array.isArray(data.data) ? data.data : [],
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function createAdminGovernorateApi(payload: {
  nameAr: string;
  nameEn?: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  const { data } = await http.post<ApiResponse<AdminGovernorate>>("/admin/governorates", payload);
  return data.data;
}

export async function updateAdminGovernorateApi(
  governorateId: string,
  payload: Partial<{ nameAr: string; nameEn: string | null; sortOrder: number; isActive: boolean }>
) {
  const { data } = await http.patch<ApiResponse<AdminGovernorate>>(`/admin/governorates/${governorateId}`, payload);
  return data.data;
}

export async function deleteAdminGovernorateApi(governorateId: string) {
  await http.delete(`/admin/governorates/${governorateId}`);
}

export async function fetchAdminCities(params?: {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  governorateId?: string;
  unassigned?: boolean;
}) {
  const { data } = await http.get<ApiResponse<AdminCity[]>>("/admin/cities", {
    params: { page: 1, limit: 50, sortBy: "sortOrder", sortOrder: "asc", ...(params || {}) },
  });
  return {
    items: Array.isArray(data.data) ? data.data : [],
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function createAdminCityApi(payload: {
  governorateId: string;
  nameAr: string;
  nameEn?: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  const { data } = await http.post<ApiResponse<AdminCity>>("/admin/cities", payload);
  return data.data;
}

export async function updateAdminCityApi(
  cityId: string,
  payload: Partial<{ governorateId: string; nameAr: string; nameEn: string | null; sortOrder: number; isActive: boolean }>
) {
  const { data } = await http.patch<ApiResponse<AdminCity>>(`/admin/cities/${cityId}`, payload);
  return data.data;
}

export async function deleteAdminCityApi(cityId: string) {
  await http.delete(`/admin/cities/${cityId}`);
}

export async function createAdminCenterApi(
  cityId: string,
  payload: { nameAr: string; nameEn?: string; sortOrder?: number; isActive?: boolean }
) {
  const { data } = await http.post<ApiResponse<AdminCityCenter>>(`/admin/cities/${cityId}/centers`, payload);
  return data.data;
}

export async function updateAdminCenterApi(
  centerId: string,
  payload: Partial<{ nameAr: string; nameEn: string | null; sortOrder: number; isActive: boolean }>
) {
  const { data } = await http.patch<ApiResponse<AdminCityCenter>>(`/admin/centers/${centerId}`, payload);
  return data.data;
}

export async function deleteAdminCenterApi(centerId: string) {
  await http.delete(`/admin/centers/${centerId}`);
}

export type { MarketItem, MarketTrend, LatestMarketData, LivestockCategory, MarketPagination } from "../types/market";

export type MarketPriceRefreshResult = {
  batchRecordedAt: string;
  requested: number;
  saved: number;
  created: number;
  updated: number;
  removedSeed?: number;
  source: string;
  fallback?: boolean;
  message?: string;
  error?: string;
};

export async function fetchAdminMarketPrices(params: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  trend?: MarketTrend;
  fromDate?: string;
  toDate?: string;
  sortBy?: "price" | "cropName" | "recordedAt" | "createdAt";
  sortOrder?: "asc" | "desc";
}) {
  const { data } = await http.get<ApiResponse<MarketItem[]>>("/admin/market-prices", { params });
  const meta = data.meta as MarketPagination & { total?: number; hasNext?: boolean; hasPrev?: boolean };
  return {
    items: data.data,
    pagination: {
      page: meta.page ?? params.page ?? 1,
      limit: meta.limit ?? params.limit ?? 10,
      totalItems: meta.totalItems ?? meta.total ?? data.data.length,
      totalPages: meta.totalPages ?? 1,
      hasNextPage: meta.hasNextPage ?? meta.hasNext ?? false,
      hasPreviousPage: meta.hasPreviousPage ?? meta.hasPrev ?? false,
    } satisfies MarketPagination,
  };
}

export async function refreshMarketPricesApi() {
  const { data } = await http.post<ApiResponse<MarketPriceRefreshResult>>("/admin/market-prices/refresh");
  return { ...data.data, apiMessage: data.message };
}

export async function fetchMarketPriceCategoriesApi() {
  const { data } = await http.get<ApiResponse<string[]>>("/admin/market-prices/categories");
  return data.data;
}

export async function fetchAdminCropPrices(params?: {
  page?: number;
  limit?: number;
  cropName?: string;
  trend?: MarketTrend;
  view?: "latest" | "history";
  fromDate?: string;
  toDate?: string;
}) {
  const { data } = await http.get<ApiResponse<MarketItem[]>>("/admin/crop-prices", {
    params: { view: "latest", ...(params || {}) },
  });
  return {
    items: data.data,
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function fetchLatestMarketDataApi() {
  const { data } = await http.get<ApiResponse<LatestMarketData>>("/market/latest");
  return data.data;
}

export async function fetchLatestCropPricesApi(params?: { cropName?: string; trend?: MarketTrend }) {
  const { data } = await http.get<ApiResponse<MarketItem[]>>("/crop-prices/latest", { params });
  return data.data;
}

export async function fetchLatestLivestockPricesApi(category: LivestockCategory = "livestock") {
  const { data } = await http.get<ApiResponse<MarketItem[]>>("/livestock-prices/latest", {
    params: { category },
  });
  return data.data;
}

export type WeatherThresholds = {
  windSpeedMax?: number;
  tempMin?: number;
  tempMax?: number;
};

export type WeatherSettings = {
  defaultCity: string;
  thresholds?: WeatherThresholds;
  updatedAt?: string;
};

export type WeatherSettingsPayload = {
  defaultCity?: string;
  thresholds?: WeatherThresholds;
};

export async function fetchWeatherSettingsApi() {
  const { data } = await http.get<ApiResponse<WeatherSettings>>("/admin/weather/settings");
  return data.data;
}

export async function updateWeatherSettingsApi(payload: WeatherSettingsPayload) {
  const { data } = await http.patch<ApiResponse<WeatherSettings>>("/admin/weather/settings", payload);
  return data.data;
}

export type { AiSettings, AiSettingsPayload } from "../types/ai";

export async function fetchAiSettingsApi() {
  const { data } = await http.get<ApiResponse<AiSettings>>("/admin/ai/settings");
  const { normalizeAiSettings } = await import("../types/ai");
  return normalizeAiSettings(data.data);
}

export async function updateAiSettingsApi(payload: AiSettingsPayload) {
  const { data } = await http.patch<ApiResponse<AiSettings>>("/admin/ai/settings", payload);
  const { normalizeAiSettings } = await import("../types/ai");
  return normalizeAiSettings(data.data);
}

export async function fetchAdminBanners() {
  const { data } = await http.get<ApiResponse<AdminBanner[]>>("/admin/banners");
  return data.data;
}

export type BannerFormPayload = {
  titleAr: string;
  titleEn: string;
  notificationTitle?: string | null;
  badgeTextAr?: string | null;
  badgeTextEn?: string | null;
  badgeText?: string | null;
  image?: File;
  linkType?: "company" | "product" | "url" | "multi" | string;
  companyId?: string | null;
  productId?: string | null;
  externalUrl?: string | null;
  linkValue?: string | null;
  sortOrder?: number;
  isActive?: boolean;
  displayDays?: number | null;
};

function appendBannerFormData(payload: BannerFormPayload) {
  const formData = new FormData();
  formData.append("titleAr", payload.titleAr);
  formData.append("titleEn", payload.titleEn);
  if (payload.notificationTitle !== undefined) {
    formData.append("notificationTitle", payload.notificationTitle ?? "");
  }
  if (payload.image) {
    formData.append("image", payload.image);
  }
  if (payload.badgeTextAr) {
    formData.append("badgeTextAr", payload.badgeTextAr);
  }
  if (payload.badgeTextEn) {
    formData.append("badgeTextEn", payload.badgeTextEn);
  }
  if (payload.badgeText) {
    formData.append("badgeText", payload.badgeText);
  }
  if (payload.linkType) {
    formData.append("linkType", payload.linkType);
  }
  formData.append("companyId", payload.companyId || "");
  formData.append("productId", payload.productId || "");
  formData.append("externalUrl", payload.externalUrl || "");
  if (payload.linkValue) {
    formData.append("linkValue", payload.linkValue);
  }
  formData.append("sortOrder", String(payload.sortOrder ?? 0));
  if (payload.displayDays != null && payload.displayDays > 0) {
    formData.append("displayDays", String(payload.displayDays));
  } else if (payload.displayDays === null) {
    formData.append("displayDays", "");
  }
  formData.append("isActive", String(payload.isActive ?? true));
  return formData;
}

export async function createAdminBannerApi(payload: BannerFormPayload) {
  const { data } = await http.post<ApiResponse<AdminBanner>>("/admin/banners", appendBannerFormData(payload), {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export async function updateAdminBannerApi(bannerId: string, payload: BannerFormPayload) {
  const { data } = await http.patch<ApiResponse<AdminBanner>>(
    `/admin/banners/${bannerId}`,
    appendBannerFormData(payload),
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data.data;
}

export async function deleteAdminBannerApi(bannerId: string) {
  await http.delete(`/admin/banners/${bannerId}`);
}

export type AdminOnboardingSlide = {
  id: string;
  imagePath: string;
  titleAr: string;
  titleEn?: string;
  subtitleAr?: string;
  subtitleEn?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
};

export async function fetchAdminOnboardingSlides() {
  const { data } = await http.get<ApiResponse<AdminOnboardingSlide[]>>("/admin/onboarding-slides");
  return data.data;
}

export type OnboardingSlideFormPayload = {
  titleAr: string;
  titleEn?: string;
  subtitleAr?: string;
  subtitleEn?: string;
  image: File;
  sortOrder?: number;
  isActive?: boolean;
};

export async function createAdminOnboardingSlideApi(payload: OnboardingSlideFormPayload) {
  const formData = new FormData();
  formData.append("titleAr", payload.titleAr);
  if (payload.titleEn) formData.append("titleEn", payload.titleEn);
  if (payload.subtitleAr) formData.append("subtitleAr", payload.subtitleAr);
  if (payload.subtitleEn) formData.append("subtitleEn", payload.subtitleEn);
  formData.append("image", payload.image);
  formData.append("sortOrder", String(payload.sortOrder ?? 0));
  formData.append("isActive", String(payload.isActive ?? true));

  const { data } = await http.post<ApiResponse<AdminOnboardingSlide>>("/admin/onboarding-slides", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export async function deleteAdminOnboardingSlideApi(slideId: string) {
  await http.delete(`/admin/onboarding-slides/${slideId}`);
}

export type AdminNotification = {
  id: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
};

export async function fetchUserNotifications(userId: string, params?: { page?: number; limit?: number }) {
  const { data } = await http.get<ApiResponse<AdminNotification[]>>(`/admin/notifications/users/${userId}`, {
    params: { page: 1, limit: 50, ...(params || {}) },
  });
  return {
    items: data.data,
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function fetchCategoryDynamicFields(categoryId: string, includeInactive = true) {
  const { data } = await http.get<ApiResponse<DynamicField[]>>(`/admin/categories/${categoryId}/dynamic-fields`, {
    params: { includeInactive },
  });
  return data.data;
}

export async function createDynamicFieldApi(
  categoryId: string,
  payload: Omit<DynamicField, "id" | "categoryId">
) {
  const { data } = await http.post<ApiResponse<DynamicField>>(`/admin/categories/${categoryId}/dynamic-fields`, payload);
  return data.data;
}

export async function updateDynamicFieldApi(fieldId: string, payload: Partial<DynamicField>) {
  const { data } = await http.patch<ApiResponse<DynamicField>>(`/admin/dynamic-fields/${fieldId}`, payload);
  return data.data;
}

export async function deleteDynamicFieldApi(fieldId: string) {
  await http.delete(`/admin/dynamic-fields/${fieldId}`);
}

export async function reorderDynamicFieldsApi(
  categoryId: string,
  fieldOrders: Array<{ fieldId: string; sortOrder: number }>
) {
  await http.patch(`/admin/categories/${categoryId}/dynamic-fields/reorder`, { fieldOrders });
}

export type SystemSettings = {
  general: {
    projectName: string;
    logo: string;
    favicon: string;
    footerText: string;
  };
  contact: {
    phone: string;
    email: string;
    partnersEmail: string;
    supportEmail: string;
    whatsapp: string;
    address: string;
  };
  social: {
    whatsapp: string;
    facebook: string;
    instagram: string;
    x: string;
    tiktok: string;
    youtube: string;
  };
  application: {
    currency: string;
    language: string;
    timezone: string;
    userMonthlyAdLimit?: number;
    splashScreen: string;
    appIcon: string;
    loginBackground: string;
  };
  appearance?: {
    logo: string;
    loginLogo: string;
    loginBackground: string;
    dashboardTheme: string;
    colorMode: "dark" | "light" | "system";
    darkModeEnabled: boolean;
    lightModeEnabled: boolean;
  };
  delivery?: {
    deliveryEnabled: boolean;
    deliveryFee: number;
  };
};

export type DeliverySettings = {
  deliveryEnabled: boolean;
  deliveryFee: number;
};

export async function fetchDeliverySettings() {
  const { data } = await http.get<ApiResponse<DeliverySettings>>("/admin/settings/delivery");
  return data.data;
}

export async function updateDeliverySettingsApi(payload: DeliverySettings) {
  const { data } = await http.put<ApiResponse<DeliverySettings>>("/admin/settings/delivery", payload);
  return data.data;
}

export async function fetchSystemSettings() {
  const { data } = await http.get<ApiResponse<SystemSettings>>("/admin/system-settings");
  return data.data;
}

export async function updateSystemSettingsApi(payload: Partial<SystemSettings>) {
  const { data } = await http.patch<ApiResponse<SystemSettings>>("/admin/system-settings", payload);
  return data.data;
}

export async function uploadSystemAssetsApi(files: {
  logo?: File | null;
  favicon?: File | null;
  splashScreen?: File | null;
  appIcon?: File | null;
  loginBackground?: File | null;
  loginLogo?: File | null;
}) {
  const formData = new FormData();
  if (files.logo) formData.append("logo", files.logo);
  if (files.favicon) formData.append("favicon", files.favicon);
  if (files.splashScreen) formData.append("splashScreen", files.splashScreen);
  if (files.appIcon) formData.append("appIcon", files.appIcon);
  if (files.loginBackground) formData.append("loginBackground", files.loginBackground);
  if (files.loginLogo) formData.append("loginLogo", files.loginLogo);

  const { data } = await http.post<ApiResponse<SystemSettings>>("/admin/system-settings/assets", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export type AppearanceSettings = {
  logo: string;
  loginLogo: string;
  loginBackground: string;
  dashboardTheme: string;
  colorMode: "dark" | "light" | "system";
  darkModeEnabled: boolean;
  lightModeEnabled: boolean;
};

export async function fetchAppearanceSettings() {
  const settings = await fetchSystemSettings();
  return (
    settings.appearance || {
      logo: settings.general.logo || "",
      loginLogo: "",
      loginBackground: settings.application.loginBackground || "",
      dashboardTheme: "emerald",
      colorMode: "system",
      darkModeEnabled: true,
      lightModeEnabled: true,
    }
  );
}

export async function updateAppearanceSettingsApi(payload: Partial<AppearanceSettings>) {
  const { data } = await http.patch<ApiResponse<SystemSettings>>("/admin/system-settings", {
    appearance: payload,
  });
  return data.data.appearance as AppearanceSettings;
}

export async function uploadAppearanceAssetsApi(files: {
  logo?: File | null;
  loginLogo?: File | null;
  loginBackground?: File | null;
}) {
  const settings = await uploadSystemAssetsApi({
    logo: files.logo,
    loginLogo: files.loginLogo,
    loginBackground: files.loginBackground,
  });
  return settings.appearance as AppearanceSettings;
}

export type PermissionActions = {
  view: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
};

export type RbacRole = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  isSystemRole: boolean;
  permissions: string[] | Record<string, PermissionActions>;
  assignedUsers?: number;
};

export type RolePermissionsPayload = {
  roles: Array<{
    id: string;
    name: string;
    slug?: string;
    description?: string | null;
    isSystemRole?: boolean;
    permissions: Record<string, PermissionActions>;
  }>;
  modules: string[];
  actions: Array<keyof PermissionActions>;
  permissionCodes?: string[];
};

export type PermissionRecord = {
  id: string;
  module: string;
  action: string;
  code: string;
};

export async function fetchRolesPermissions() {
  const { data } = await http.get<ApiResponse<RolePermissionsPayload>>("/admin/roles-permissions");
  return data.data;
}

export async function fetchAdminRoles() {
  const { data } = await http.get<ApiResponse<RbacRole[]>>("/admin/roles");
  return data.data;
}

export async function fetchAdminPermissions() {
  const { data } = await http.get<ApiResponse<PermissionRecord[]>>("/admin/permissions");
  return data.data;
}

export async function createRoleApi(payload: {
  name: string;
  description?: string;
  permissions?: Record<string, PermissionActions>;
}) {
  const { data } = await http.post<ApiResponse<RbacRole>>("/admin/roles", payload);
  return data.data;
}

export async function updateRoleApi(
  roleId: string,
  payload: { name?: string; description?: string; permissions?: Record<string, PermissionActions> }
) {
  const { data } = await http.put<ApiResponse<RbacRole>>(`/admin/roles/${roleId}`, payload);
  return data.data;
}

export async function deleteRoleApi(roleId: string) {
  await http.delete(`/admin/roles/${roleId}`);
}

export async function fetchUserAdminRole(userId: string) {
  const { data } = await http.get<ApiResponse<{ userId: string; role: RbacRole | null }>>(
    `/admin/users/${userId}/role`
  );
  return data.data;
}

export async function assignUserAdminRoleApi(userId: string, roleId: string) {
  const { data } = await http.put<ApiResponse<{ userId: string; role: RbacRole }>>(
    `/admin/users/${userId}/role`,
    { roleId }
  );
  return data.data;
}

export type JoinUsApplicationListItem = {
  id: string;
  applicationType: string;
  joinApplicationTypeId?: string | null;
  applicantName: string;
  companyName?: string;
  phone: string;
  email?: string;
  city: string;
  status: string;
  createdAt: string;
};

export type JoinUsApplicationDetail = {
  id: string;
  applicationType: string;
  joinApplicationTypeId?: string | null;
  formVersionId?: string | null;
  /** The exact question set the answers were submitted against (null for legacy/company applications). */
  form?: { id: string; version: number; status?: string; questions: import("./provider-forms-api").FormQuestion[] } | null;
  status: string;
  fullName: string;
  companyName?: string;
  phone: string;
  email?: string;
  city: string;
  bio?: string;
  whatsappNumber?: string;
  profileImage?: string;
  idImage?: string;
  licenseImage?: string;
  commercialReg?: string;
  businessLicense?: string;
  description?: string;
  specializations?: string[];
  otherTypeLabel?: string;
  yearsOfExperience?: number;
  experiencePeriod?: string;
  hasQualification?: boolean;
  qualificationName?: string;
  hasLicense?: string;
  hasWorkSamples?: boolean;
  providesAtClientLocation?: boolean;
  hasOwnPremises?: boolean;
  providesRemoteService?: boolean;
  serviceCoverageAreas?: string;
  attachments?: string[];
  answers?: Record<string, unknown>;
  adminNote?: string;
  reviewedAt?: string;
  createdAt: string;
  review: {
    kind: "company" | "serviceProvider" | "other";
    approveButtonText: string;
    fields: Record<string, unknown>;
  };
};

export type JoinUsTab = "ALL" | string;

export async function fetchJoinUsApplications(params: {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  tab?: JoinUsTab;
  /** Provider type code (from the backend filter source) or COMPANY. */
  applicationType?: string;
}) {
  const { data } = await http.get<ApiResponse<JoinUsApplicationListItem[]>>("/admin/join-us", {
    params: {
      page: params.page,
      limit: params.limit,
      search: params.search,
      status: params.status,
      tab: params.applicationType ? undefined : params.tab || "ALL",
      applicationType: params.applicationType,
    },
  });
  return {
    items: data.data,
    meta: data.meta as { page?: number; limit?: number; total?: number; totalPages?: number },
  };
}

export async function fetchJoinUsApplicationById(applicationId: string) {
  const { data } = await http.get<ApiResponse<JoinUsApplicationDetail>>(
    `/admin/join-us/${applicationId}`
  );
  return data.data;
}

export async function approveJoinUsApplicationApi(
  applicationId: string,
  payload: {
    email?: string;
    password?: string;
    maxProducts?: number;
    displayDays?: number;
    categoryIds?: string[];
    adminNote?: string;
  }
) {
  const { data } = await http.post<
    ApiResponse<{
      credentials?: { email: string; password: string; deliveryChannels?: string[] };
    }>
  >(`/admin/join-us/${applicationId}/approve`, payload);
  return data.data;
}

export async function rejectJoinUsApplicationApi(
  applicationId: string,
  payload: { adminNote?: string }
) {
  const { data } = await http.post<ApiResponse<JoinUsApplicationDetail>>(
    `/admin/join-us/${applicationId}/reject`,
    payload
  );
  return data.data;
}

// Content Management APIs
export type PrivacyPolicy = {
  id: string;
  titleAr: string;
  titleEn?: string | null;
  contentAr: string;
  contentEn?: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type FaqItem = {
  id: string;
  questionAr: string;
  questionEn?: string | null;
  answerAr: string;
  answerEn?: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TermsItem = {
  id: string;
  titleAr: string;
  titleEn?: string | null;
  contentAr: string;
  contentEn?: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export async function fetchAdminPrivacyPolicy() {
  const { data } = await http.get<ApiResponse<PrivacyPolicy>>("/admin/content/privacy-policy");
  return data.data;
}

export async function updateAdminPrivacyPolicyApi(payload: Partial<PrivacyPolicy>) {
  const { data } = await http.patch<ApiResponse<PrivacyPolicy>>("/admin/content/privacy-policy", payload);
  return data.data;
}

export async function fetchAdminFaqs() {
  const { data } = await http.get<ApiResponse<FaqItem[]>>("/admin/content/faq");
  return data.data;
}

export async function createAdminFaqApi(payload: {
  questionAr: string;
  questionEn?: string;
  answerAr: string;
  answerEn?: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  const { data } = await http.post<ApiResponse<FaqItem>>("/admin/content/faq", payload);
  return data.data;
}

export async function updateAdminFaqApi(
  faqId: string,
  payload: Partial<{
    questionAr: string;
    questionEn?: string;
    answerAr: string;
    answerEn?: string;
    sortOrder?: number;
    isActive?: boolean;
  }>
) {
  const { data } = await http.patch<ApiResponse<FaqItem>>(`/admin/content/faq/${faqId}`, payload);
  return data.data;
}

export async function deleteAdminFaqApi(faqId: string) {
  const { data } = await http.delete<ApiResponse<{ success: boolean }>>(`/admin/content/faq/${faqId}`);
  return data;
}

export async function fetchAdminTerms() {
  const { data } = await http.get<ApiResponse<TermsItem[]>>("/admin/content/terms");
  return data.data;
}

export async function createAdminTermApi(payload: {
  titleAr: string;
  titleEn?: string;
  contentAr: string;
  contentEn?: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  const { data } = await http.post<ApiResponse<TermsItem>>("/admin/content/terms", payload);
  return data.data;
}

export async function updateAdminTermApi(
  termId: string,
  payload: Partial<{
    titleAr: string;
    titleEn?: string;
    contentAr: string;
    contentEn?: string;
    sortOrder?: number;
    isActive?: boolean;
  }>
) {
  const { data } = await http.patch<ApiResponse<TermsItem>>(`/admin/content/terms/${termId}`, payload);
  return data.data;
}

export async function deleteAdminTermApi(termId: string) {
  const { data } = await http.delete<ApiResponse<{ success: boolean }>>(`/admin/content/terms/${termId}`);
  return data;
}


export type AdminReviewTargetKind = "COMPANY" | "USER" | "PROVIDER" | "PRODUCT";

export type AdminReview = {
  id: string;
  rating: number;
  comment: string;
  author: { id: string; name: string; phone: string | null; profileImage: string | null } | null;
  target: { kind: AdminReviewTargetKind; id: string; name: string | null } | null;
  reportCount: number;
  createdAt: string;
  updatedAt: string;
};

export type AdminReviewsQuery = {
  page: number;
  limit: number;
  search?: string;
  targetType?: AdminReviewTargetKind;
  rating?: number;
  withCommentOnly?: boolean;
  reportedOnly?: boolean;
  sortBy?: "createdAt" | "rating";
  sortOrder?: "asc" | "desc";
};

export async function fetchAdminReviews(params: AdminReviewsQuery) {
  const { data } = await http.get<ApiResponse<AdminReview[]>>("/admin/reviews", { params });
  return { items: data.data, meta: data.meta };
}

export async function deleteAdminReviewApi(reviewId: string) {
  const { data } = await http.delete<
    ApiResponse<{ deleted: boolean; reviewId: string; resolvedReports: number }>
  >(`/admin/reviews/${reviewId}`);
  return data.data;
}
