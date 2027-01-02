import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { ReceiptLong } from "@mui/icons-material";
import {
  Alert,
  AlertTitle,
  Avatar,
  Box,
  Chip,
  Divider,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  DataTable,
  EmptyState,
  FilterBar,
  PageHeader,
  TablePaginationBar,
  TableRowActions,
  resolveTotalPages,
} from "../../components/layout";
import { AppDrawer, AppStatCard } from "../../components/design-system";
import { useI18n } from "../../hooks/use-i18n";
import {
  fetchCompanyOrder,
  fetchCompanyOrderStats,
  fetchCompanyOrders,
  type CompanyOrder,
  type CompanyOrderStatus,
} from "../../services/company-api";
import { resolveAssetUrl } from "../../utils/asset-url";
import { getApiErrorMessage } from "../../utils/api-error";

const STATUSES: CompanyOrderStatus[] = ["PENDING", "CONFIRMED", "PREPARING", "DELIVERED", "CANCELLED"];
const ALL = "ALL";

/** The company only watches the status; the admin is the one who moves it. */
function statusColor(status: CompanyOrderStatus): "default" | "info" | "warning" | "success" | "error" {
  if (status === "DELIVERED") return "success";
  if (status === "CANCELLED") return "error";
  if (status === "PREPARING") return "warning";
  if (status === "CONFIRMED") return "info";
  return "default";
}

type OrderRow = CompanyOrder & Record<string, unknown>;

export function CompanyOrdersPage() {
  const { t, language } = useI18n();
  const locale = language === "ar" ? "ar-EG" : "en-US";
  const currency = t("market.currency");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [status, setStatus] = useState<string>(ALL);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  // `?order=<id>` opens an order straight from a notification, and survives a
  // reload or a shared link. Closing the drawer clears it again.
  const [searchParams, setSearchParams] = useSearchParams();
  const openOrderId = searchParams.get("order");
  const setOpenOrderId = (orderId: string | null) => {
    setSearchParams(
      (params) => {
        const next = new URLSearchParams(params);
        if (orderId) next.set("order", orderId);
        else next.delete("order");
        return next;
      },
      { replace: true }
    );
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const changeStatus = (value: string) => {
    setStatus(value);
    setPage(1);
  };
  const changePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const money = (value: number) => `${currency} ${Number(value || 0).toLocaleString(locale)}`;
  const statusLabel = (value: CompanyOrderStatus) => t(`orders.status.${value}`, value);

  // Refetched on an interval so an admin status change shows up without a reload.
  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["company-orders", page, pageSize, status, search],
    queryFn: () =>
      fetchCompanyOrders({
        page,
        limit: pageSize,
        status: status === ALL ? undefined : (status as CompanyOrderStatus),
        search: search || undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      }),
    placeholderData: (previous) => previous,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  const { data: stats } = useQuery({
    queryKey: ["company-order-stats"],
    queryFn: fetchCompanyOrderStats,
    refetchInterval: 60_000,
  });

  const { data: detail, isLoading: detailLoading } = useQuery({
    queryKey: ["company-order", openOrderId],
    queryFn: () => fetchCompanyOrder(openOrderId as string),
    enabled: Boolean(openOrderId),
  });

  const rows = useMemo<OrderRow[]>(() => (data?.items || []) as OrderRow[], [data?.items]);
  const totalPages = resolveTotalPages(data?.meta);

  if (isError) {
    return <EmptyState title={t("companyOrders.loadFailed")} description={getApiErrorMessage(error)} />;
  }

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title={t("companyOrders.title")}
        subtitle={t("companyOrders.subtitle")}
        icon={<ReceiptLong fontSize="small" />}
      />

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
        }}
      >
        <AppStatCard title={t("companyOrders.stat.total")} value={stats?.total ?? 0} iconColor="primary" />
        <AppStatCard
          title={t("orders.status.PENDING")}
          value={stats?.byStatus?.PENDING ?? 0}
          iconColor="warning"
        />
        <AppStatCard
          title={t("orders.status.DELIVERED")}
          value={stats?.byStatus?.DELIVERED ?? 0}
          iconColor="success"
        />
        <AppStatCard
          title={t("companyOrders.stat.revenue")}
          value={money(stats?.deliveredRevenue ?? 0)}
          hint={t("companyOrders.stat.revenueHint")}
          iconColor="info"
        />
      </Box>

      <FilterBar>
        <TextField
          size="small"
          label={t("companyOrders.search")}
          placeholder={t("companyOrders.searchPlaceholder")}
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          sx={{ minWidth: 240 }}
        />
        <TextField
          select
          size="small"
          label={t("companyOrders.filterStatus")}
          value={status}
          onChange={(event) => changeStatus(event.target.value)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value={ALL}>{t("companyOrders.allStatuses")}</MenuItem>
          {STATUSES.map((value) => (
            <MenuItem key={value} value={value}>
              {statusLabel(value)}
            </MenuItem>
          ))}
        </TextField>
      </FilterBar>

      <DataTable<OrderRow>
        loading={isLoading}
        emptyMessage={t("companyOrders.empty")}
        getRowKey={(row) => row.id}
        onRowClick={(row) => setOpenOrderId(row.id)}
        data={rows}
        columns={[
          {
            key: "id",
            label: t("companyOrders.col.order"),
            render: (row) => (
              <Stack>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  #{row.id.slice(0, 8).toUpperCase()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(row.createdAt).toLocaleString(locale)}
                </Typography>
              </Stack>
            ),
          },
          {
            key: "customer",
            label: t("companyOrders.col.customer"),
            render: (row) => row.customer?.name || "-",
          },
          {
            key: "itemsCount",
            label: t("companyOrders.col.items"),
            render: (row) => `${row.itemsCount}`,
          },
          {
            key: "companyTotal",
            label: t("companyOrders.col.total"),
            render: (row) => (
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {money(row.companyTotal)}
              </Typography>
            ),
          },
          {
            key: "status",
            label: t("companyOrders.col.status"),
            render: (row) => (
              <Chip size="small" color={statusColor(row.status)} label={statusLabel(row.status)} />
            ),
          },
          {
            key: "updatedAt",
            label: t("companyOrders.col.actions"),
            render: (row) => (
              <TableRowActions
                onView={() => setOpenOrderId(row.id)}
                viewLabel={t("companyOrders.viewDetails")}
              />
            ),
          },
        ]}
      />

      {rows.length > 0 || totalPages > 1 ? (
        <TablePaginationBar
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          pageSize={pageSize}
          onPageSizeChange={changePageSize}
          isFetching={isFetching}
          totalItems={data?.meta?.total}
        />
      ) : null}

      <AppDrawer
        open={Boolean(openOrderId)}
        onClose={() => setOpenOrderId(null)}
        title={openOrderId ? `${t("companyOrders.detailTitle")} #${openOrderId.slice(0, 8).toUpperCase()}` : ""}
        width={480}
      >
        {detailLoading || !detail ? (
          <Typography variant="body2" color="text.secondary" sx={{ px: 2.5, py: 2 }}>
            {t("common.loading")}
          </Typography>
        ) : (
          <Stack spacing={2.5} sx={{ px: 2.5, py: 2 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Chip size="small" color={statusColor(detail.status)} label={statusLabel(detail.status)} />
              <Typography variant="body2" color="text.secondary">
                {new Date(detail.createdAt).toLocaleString(locale)}
              </Typography>
            </Stack>

            {detail.status === "CANCELLED" ? (
              <Alert severity="error" variant="outlined" sx={{ borderRadius: "8px" }}>
                <AlertTitle sx={{ fontWeight: 700, mb: 0.25 }}>
                  {detail.cancelledBy === "CUSTOMER"
                    ? t("companyOrders.cancelledByCustomer")
                    : detail.cancelledBy === "ADMIN"
                      ? t("companyOrders.cancelledByAdmin")
                      : t("orders.status.CANCELLED")}
                </AlertTitle>
                {detail.cancelledAt ? (
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    {new Date(detail.cancelledAt).toLocaleString(locale)}
                  </Typography>
                ) : null}
                {detail.cancelReason ? (
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {t("companyOrders.cancelReason")}: {detail.cancelReason}
                  </Typography>
                ) : null}
              </Alert>
            ) : null}

            <Paper variant="outlined" sx={{ p: 2, borderRadius: "8px" }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                {t("companyOrders.customer")}
              </Typography>
              <Typography variant="body2">{detail.customer?.name || "-"}</Typography>
              {detail.customer?.phone ? (
                <Typography variant="body2" color="text.secondary" dir="ltr">
                  {detail.customer.phone}
                </Typography>
              ) : null}
              {detail.address ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {[detail.address.city, detail.address.district, detail.address.street]
                    .filter(Boolean)
                    .join(" — ")}
                </Typography>
              ) : null}
              {detail.notes ? (
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                  {t("companyOrders.notes")}: {detail.notes}
                </Typography>
              ) : null}
            </Paper>

            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                {t("companyOrders.myItems")}
              </Typography>
              <Stack spacing={1}>
                {detail.items.map((item) => (
                  <Stack
                    key={item.id}
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: "center", p: 1, borderRadius: "8px", bgcolor: "action.hover" }}
                  >
                    <Avatar
                      src={item.image ? resolveAssetUrl(item.image) : undefined}
                      alt={item.title}
                      variant="rounded"
                      sx={{ width: 44, height: 44, borderRadius: "8px" }}
                    />
                    <Stack sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                        {item.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.quantity} {item.unit} × {money(item.price)}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {money(item.lineTotal)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
              <Divider sx={{ my: 1.5 }} />
              <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {t("companyOrders.myTotal")}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {money(detail.companyTotal)}
                </Typography>
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                {t("companyOrders.timeline")}
              </Typography>
              <Stack spacing={1}>
                {detail.statusHistory.map((entry, index) => (
                  <Stack
                    key={`${entry.status}-${entry.createdAt}-${index}`}
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: "center" }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        bgcolor: index === detail.statusHistory.length - 1 ? "primary.main" : "divider",
                        flexShrink: 0,
                      }}
                    />
                    <Typography variant="body2" sx={{ flex: 1 }}>
                      {statusLabel(entry.status)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(entry.createdAt).toLocaleString(locale)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>
          </Stack>
        )}
      </AppDrawer>
    </Stack>
  );
}
