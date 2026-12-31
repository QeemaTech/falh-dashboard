import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Comment, Flag, Star } from "@mui/icons-material";
import {
  Avatar,
  Button,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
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
import { AppModal } from "../../components/design-system";
import { PermissionGate } from "../../components/permission-gate";
import { toast } from "../../components/ui/sonner";
import { useI18n } from "../../hooks/use-i18n";
import {
  deleteAdminReviewApi,
  fetchAdminReviews,
  type AdminReview,
  type AdminReviewTargetKind,
} from "../../services/admin-api";
import { resolveAssetUrl } from "../../utils/asset-url";
import { getApiErrorMessage } from "../../utils/api-error";

const TARGET_TYPES: AdminReviewTargetKind[] = ["COMPANY", "USER", "PROVIDER", "PRODUCT"];
const RATINGS = [5, 4, 3, 2, 1];
const ALL = "ALL";

type ReviewRow = AdminReview & Record<string, unknown>;

export function ReviewsPage() {
  const { t } = useI18n();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [targetType, setTargetType] = useState<string>(ALL);
  const [rating, setRating] = useState<string>(ALL);
  const [reportedOnly, setReportedOnly] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<AdminReview | null>(null);

  // Debounced search: one request per pause, not one per keystroke. Resetting the
  // page here (and in every filter handler) keeps it out of a cascading effect.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const changeTargetType = (value: string) => {
    setTargetType(value);
    setPage(1);
  };
  const changeRating = (value: string) => {
    setRating(value);
    setPage(1);
  };
  const toggleReportedOnly = () => {
    setReportedOnly((value) => !value);
    setPage(1);
  };
  const changePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["admin-reviews", page, pageSize, search, targetType, rating, reportedOnly],
    queryFn: () =>
      fetchAdminReviews({
        page,
        limit: pageSize,
        search: search || undefined,
        targetType: targetType === ALL ? undefined : (targetType as AdminReviewTargetKind),
        rating: rating === ALL ? undefined : Number(rating),
        reportedOnly: reportedOnly || undefined,
        withCommentOnly: true,
        sortBy: "createdAt",
        sortOrder: "desc",
      }),
    placeholderData: (previous) => previous,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminReviewApi,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
      // Deleting a reported comment closes its reports, so that list is stale too.
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      setConfirmTarget(null);
      toast.success(
        result.resolvedReports > 0
          ? `${t("reviews.deleted")} · ${t("reviews.reportsResolved")}: ${result.resolvedReports}`
          : t("reviews.deleted")
      );
    },
    onError: (err: unknown) => toast.error(getApiErrorMessage(err, t("reviews.deleteFailed"))),
  });

  const rows = useMemo<ReviewRow[]>(() => (data?.items || []) as ReviewRow[], [data?.items]);
  const totalPages = resolveTotalPages(data?.meta);

  if (isError) {
    return <EmptyState title={t("reviews.loadFailed")} description={getApiErrorMessage(error)} />;
  }

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title={t("reviews.title")}
        subtitle={t("reviews.subtitle")}
        icon={<Comment fontSize="small" />}
      />

      <FilterBar>
        <TextField
          size="small"
          label={t("reviews.search")}
          placeholder={t("reviews.searchPlaceholder")}
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          sx={{ minWidth: 240 }}
        />
        <TextField
          select
          size="small"
          label={t("reviews.filterTarget")}
          value={targetType}
          onChange={(event) => changeTargetType(event.target.value)}
          sx={{ minWidth: 170 }}
        >
          <MenuItem value={ALL}>{t("reviews.allTargets")}</MenuItem>
          {TARGET_TYPES.map((type) => (
            <MenuItem key={type} value={type}>
              {t(`reviews.target.${type}`, type)}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          label={t("reviews.filterRating")}
          value={rating}
          onChange={(event) => changeRating(event.target.value)}
          sx={{ minWidth: 140 }}
        >
          <MenuItem value={ALL}>{t("reviews.allRatings")}</MenuItem>
          {RATINGS.map((value) => (
            <MenuItem key={value} value={String(value)}>
              {value} ★
            </MenuItem>
          ))}
        </TextField>
        <Button
          variant={reportedOnly ? "contained" : "outlined"}
          color={reportedOnly ? "error" : "inherit"}
          startIcon={<Flag />}
          onClick={toggleReportedOnly}
          sx={{ borderRadius: "8px" }}
        >
          {t("reviews.reportedOnly")}
        </Button>
      </FilterBar>

      <DataTable<ReviewRow>
        loading={isLoading}
        emptyMessage={t("reviews.empty")}
        getRowKey={(row) => row.id}
        data={rows}
        columns={[
          {
            key: "author",
            label: t("reviews.col.author"),
            render: (row) => (
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <Avatar
                  src={row.author?.profileImage ? resolveAssetUrl(row.author.profileImage) : undefined}
                  alt={row.author?.name || "-"}
                  sx={{ width: 36, height: 36, borderRadius: "8px" }}
                />
                <Stack>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {row.author?.name || "-"}
                  </Typography>
                  {row.author?.phone ? (
                    <Typography variant="caption" color="text.secondary">
                      {row.author.phone}
                    </Typography>
                  ) : null}
                </Stack>
              </Stack>
            ),
          },
          {
            key: "comment",
            label: t("reviews.col.comment"),
            render: (row) => (
              <Tooltip title={row.comment || ""}>
                <Typography
                  variant="body2"
                  sx={{
                    maxWidth: 360,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {row.comment || "-"}
                </Typography>
              </Tooltip>
            ),
          },
          {
            key: "target",
            label: t("reviews.col.target"),
            render: (row) =>
              row.target ? (
                <Stack spacing={0.25}>
                  <Chip
                    size="small"
                    label={t(`reviews.target.${row.target.kind}`, row.target.kind)}
                    sx={{ borderRadius: "8px", width: "fit-content" }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {row.target.name || "-"}
                  </Typography>
                </Stack>
              ) : (
                "-"
              ),
          },
          {
            key: "rating",
            label: t("reviews.col.rating"),
            render: (row) => (
              <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                <Star sx={{ fontSize: 16, color: "warning.main" }} />
                <Typography variant="body2">{row.rating}</Typography>
              </Stack>
            ),
          },
          {
            key: "reportCount",
            label: t("reviews.col.reports"),
            render: (row) =>
              row.reportCount > 0 ? (
                <Chip size="small" color="error" icon={<Flag />} label={row.reportCount} sx={{ borderRadius: "8px" }} />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  0
                </Typography>
              ),
          },
          {
            key: "createdAt",
            label: t("reviews.col.date"),
            render: (row) => new Date(row.createdAt).toLocaleDateString(),
          },
          {
            key: "id",
            label: t("reviews.col.actions"),
            render: (row) => (
              <PermissionGate permission="reviews.delete">
                <TableRowActions
                  onDelete={() => setConfirmTarget(row)}
                  disableDelete={deleteMutation.isPending}
                  deleteLabel={t("reviews.delete")}
                />
              </PermissionGate>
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

      <AppModal
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title={t("reviews.confirmDeleteTitle")}
        footer={
          <Stack direction="row" spacing={1}>
            <Button
              variant="contained"
              color="error"
              disabled={deleteMutation.isPending}
              onClick={() => confirmTarget && deleteMutation.mutate(confirmTarget.id)}
              sx={{ borderRadius: "8px" }}
            >
              {t("common.delete", "Delete")}
            </Button>
            <Button onClick={() => setConfirmTarget(null)} sx={{ borderRadius: "8px" }}>
              {t("common.cancel", "Cancel")}
            </Button>
          </Stack>
        }
      >
        <Stack spacing={1.5}>
          <Typography variant="body2">{t("reviews.confirmDeleteBody")}</Typography>
          {confirmTarget ? (
            <Typography
              variant="body2"
              sx={{ p: 1.5, borderRadius: "8px", bgcolor: "action.hover", fontStyle: "italic" }}
            >
              {confirmTarget.comment || "-"}
            </Typography>
          ) : null}
          {confirmTarget && confirmTarget.reportCount > 0 ? (
            <Typography variant="caption" color="error">
              {t("reviews.confirmDeleteReports")}
            </Typography>
          ) : null}
        </Stack>
      </AppModal>
    </Stack>
  );
}
