import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ChevronLeft,
  Plus,
} from "lucide-react";

import {
  tablesApi,
  type AdminTable,
  type Area,
} from "../../../api/admin-tables.api";

import { getApiError } from "../../../api/error";

import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import { DataTable } from "../../../components/ui/DataTable";

import {
  FeedbackAlert,
} from "../../../components/ui/FeedbackAlert";

import {
  TableFilters,
  readFilters,
} from "./TableFilters";

import { TableList } from "./TableList";
import { TableEditor } from "./TableEditor";

import "./AdminTablesPage.css";

// Các chế độ hiển thị.
type Mode =
  | "list"
  | "new"
  | "edit"
  | "detail"
  | "areas";

const base = "/admin/tables";

export function AdminTablesPage({
  mode = "list",
}: {
  mode?: Mode;
}) {
  const { id } = useParams();

  const { search, key } = useLocation();

  const navigate = useNavigate();

  // Danh sách bàn.
  const [rows, setRows] = useState<AdminTable[]>([]);

  // Danh sách khu vực.
  const [areas, setAreas] = useState<Area[]>([]);

  // Chi tiết bàn đang chọn.
  const [selected, setSelected] =
    useState<AdminTable>();

  const [failure, setError] =
    useState<string>();

  const [loaded, setLoaded] =
    useState<string>();

  const [revision, setRevision] =
    useState(0);

  const [notice, setNotice] =
    useState("");

  // Phân biệt dữ liệu đã tải giữa các lần điều hướng.
  const requestKey = `${key}-${revision}`;

  const loading = loaded !== requestKey;

  const error = loading
    ? undefined
    : failure;

  const listUrl = base + search;

  const isList = mode === "list";

  const table =
    id && selected?.id === Number(id)
      ? selected
      : undefined;

  function retry() {
    setRevision((value) => value + 1);
  }

  // Tự động ẩn thông báo sau 5 giây.
  useEffect(() => {
    if (!notice || !isList) return;

    const timer = window.setTimeout(
      () => setNotice(""),
      5000,
    );

    return () => window.clearTimeout(timer);
  }, [notice, isList]);

  // =========================
  // TẢI DỮ LIỆU
  // =========================

  useEffect(() => {
    if (!isList) setNotice("");

    const request = new AbortController();

    const { signal } = request;

    setLoaded(undefined);
    setError(undefined);
    setSelected(undefined);

    async function load() {
      // Trang chi tiết hoặc chỉnh sửa bàn.
      if (mode === "detail" || mode === "edit") {
        const tableId = Number(id);

        if (
          !Number.isSafeInteger(tableId) ||
          tableId <= 0
        ) {
          setError("ID bàn không hợp lệ.");
          return;
        }

        // Chỉnh sửa cần thêm danh sách khu vực.
        const [item, zones] = await Promise.all([
          tablesApi.detail(tableId, signal),

          mode === "edit"
            ? tablesApi.areas(signal)
            : Promise.resolve([]),
        ]);

        if (signal.aborted) return;

        setSelected(item);
        setAreas(zones);

        return;
      }

      // Trang danh sách, thêm bàn hoặc khu vực.
      const [items, zones] = await Promise.all([
        isList
          ? tablesApi.list(
              readFilters(
                new URLSearchParams(search)
              ),
              signal,
            )
          : Promise.resolve([]),

        tablesApi.areas(signal),
      ]);

      if (signal.aborted) return;

      setRows(items);
      setAreas(zones);
    }

    load()
      .catch((cause) => {
        if (signal.aborted) return;

        const apiError = getApiError(cause);

        setError(
          apiError.code === "TABLE_NOT_FOUND"
            ? "Bàn không tồn tại."
            : apiError.message ||
              "Không thể tải dữ liệu."
        );
      })
      .finally(() => {
        if (!signal.aborted) {
          setLoaded(requestKey);
        }
      });

    // Hủy request cũ khi chuyển trang.
    return () => request.abort();
  }, [mode, isList, id, search, requestKey]);

  // =========================
  // CHI TIẾT, THÊM, CHỈNH SỬA
  // =========================

  if (!isList && mode !== "areas") {
    if (
      !loading &&
      !error &&
      (mode === "new" || table)
    ) {
      return (
        <TableEditor
          key={mode + id}

          table={table}
          areas={areas}

          detail={mode === "detail"}

          onBack={() => navigate(listUrl)}

          onEdit={() =>
            navigate(
              `${base}/${id}/edit${search}`
            )
          }

          onSaved={(message) => {
            setNotice(message);

            navigate(listUrl, {
              replace: true,
            });
          }}
        />
      );
    }

    return (
      <section className="at-page">
        <Button
          variant="ghost"
          leadingIcon={<ChevronLeft size={18} />}

          onClick={() => navigate(listUrl)}
        >
          Quay lại danh sách
        </Button>

        {loading ? (
          <p role="status">
            Đang tải thông tin bàn…
          </p>
        ) : (
          <p role="alert">
            {error || "Không tìm thấy bàn này."}
          </p>
        )}

        {error && (
          <Button
            variant="outline"
            onClick={retry}
          >
            Thử lại
          </Button>
        )}
      </section>
    );
  }

  // =========================
  // DANH SÁCH BÀN VÀ KHU VỰC
  // =========================

  return (
    <section className="at-page">
      <header className="at-line">
        <div>
          <h1>Bàn và khu vực</h1>

          <p>
            Quản lý bàn, sức chứa và khu vực
            phục vụ trong nhà hàng.
          </p>
        </div>

        {isList && (
          <Button
            leadingIcon={<Plus size={20} />}

            onClick={() =>
              navigate(base + "/new" + search)
            }
          >
            Thêm bàn
          </Button>
        )}
      </header>

      {/* Thanh chuyển tab */}
      <nav
        className="at-tabs"
        aria-label="Bàn và khu vực"
      >
        <Link
          to={listUrl}

          aria-current={
            isList ? "page" : undefined
          }
        >
          Bàn
        </Link>

        <Link
          to={base + "/areas" + search}

          aria-current={
            !isList ? "page" : undefined
          }
        >
          Khu vực
        </Link>
      </nav>

      {isList ? (
        <>
          {notice && (
            <FeedbackAlert
              variant="success"
              title="Đã cập nhật danh sách bàn"
              message={notice}
            />
          )}

          <TableFilters
            key={search}

            areas={areas}
            loading={loading}
          />

          <TableList
            rows={rows}
            error={error}
            loading={loading}
            retry={retry}
          />
        </>
      ) : (
        // Danh sách khu vực.
        <DataTable<Area>
          data={areas}

          caption="Danh sách khu vực"

          getRowKey={(area) => area.id}

          loading={loading}
          error={error}
          onRetry={retry}

          showPagination={false}

          summary={`${areas.length} khu vực`}

          emptyTitle="Chưa có khu vực"

          columns={[
            {
              id: "name",
              header: "Khu vực",
              width: 160,

              render: (area) => area.name,
            },

            {
              id: "description",
              header: "Mô tả",
              width: 220,

              render: (area) =>
                area.description || "—",
            },

            {
              id: "active",
              header: "Trạng thái",
              width: 170,

              render: (area) => (
                <Badge
                  variant={
                    area.active
                      ? "active"
                      : "inactive"
                  }
                >
                  {area.active
                    ? "Đang hoạt động"
                    : "Ngừng dùng"}
                </Badge>
              ),
            },
          ]}
        />
      )}
    </section>
  );
}