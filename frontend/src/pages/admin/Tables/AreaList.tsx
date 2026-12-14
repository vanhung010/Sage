import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  ChevronLeft,
  MapPin,
  Plus,
} from "lucide-react";

import type {
  Area,
} from "../../../api/admin-tables.api";

import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";

import {
  DataTable,
  type DataTableColumn,
} from "../../../components/ui/DataTable";

import {
  FeedbackAlert,
} from "../../../components/ui/FeedbackAlert";

import {
  AreaDialog,
  type AreaNotice,
} from "./AreaDialog";

import "./AreaList.css";

type Props = {
  areas: Area[];

  loading: boolean;

  error?: string;

  retry: () => void;

  // Thanh tab Bàn và Khu vực.
  children: ReactNode;
};

export function AreaList({
  areas,
  loading,
  error,
  retry,
  children,
}: Props) {
  const { state, search } = useLocation();

  const navigate = useNavigate();

  // null: đóng modal
  // "new": thêm khu vực
  // Area: chỉnh sửa khu vực
  const [editor, setEditor] = useState<
    Area | "new" | null
  >(null);

  const [notice, setNotice] =
    useState<AreaNotice>();

  // Tự động ẩn thông báo sau 5 giây.
  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(
      () => setNotice(undefined),
      5000,
    );

    return () => window.clearTimeout(timer);
  }, [notice]);

  function open(value: Area | "new") {
    setNotice(undefined);

    setEditor(value);
  }

  // =========================
  // THỐNG KÊ
  // =========================

  const active = areas.filter(
    (area) => area.active
  ).length;

  const summary =
    `${areas.length} khu vực · ` +
    `${active} đang hoạt động · ` +
    `${areas.length - active} ngừng dùng`;

  // Badge trạng thái.
  const badge = (area: Area) => (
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
  );

  // Cột thao tác chỉ có nút Sửa.
  const edit = (area: Area) => (
    <Button
      type="button"
      variant="ghost"

      aria-label={`Sửa khu vực ${area.name}`}

      onClick={() => open(area)}
    >
      Sửa
    </Button>
  );

  // =========================
  // CẤU HÌNH DATATABLE
  // =========================

  const columns: DataTableColumn<Area>[] = [
    {
      id: "name",
      header: "Khu vực",
      width: 180,

      render: (area) => area.name,
    },

    {
      id: "description",
      header: "Mô tả",
      width: 302,

      render: (area) =>
        area.description || "—",
    },

    {
      id: "active",
      header: "Trạng thái",
      width: 166,

      render: badge,
    },

    {
      id: "edit",
      header: "Thao tác",
      width: 138,

      align: "center",

      render: edit,
    },
  ];

  const hasRows =
    !loading && !error && areas.length > 0;

  return (
    <section className="at-page area-page">
      {/* Tiêu đề */}
      <header className="at-line">
        <div>
          <h1>Bàn và khu vực</h1>

          <p>
            Tổ chức các khu vực phục vụ và quản lý
            thông tin khu vực.
          </p>
        </div>

        <Button
          leadingIcon={<Plus size={20} />}

          onClick={() => open("new")}
        >
          Thêm khu vực
        </Button>
      </header>

      {/* Thanh tab */}
      {children}

      {/* Khi điều hướng từ màn hình thêm bàn */}
      {state?.tableDraft && (
        <Button
          variant="outline"

          leadingIcon={<ChevronLeft size={18} />}

          onClick={() =>
            navigate("/admin/tables/new" + search, {
              state,
              replace: true,
            })
          }
        >
          Quay lại thêm bàn
        </Button>
      )}

      {/* Thông báo thành công */}
      {notice && (
        <FeedbackAlert
          variant="success"
          {...notice}
        />
      )}

      {/* Desktop */}
      <DataTable
        columns={columns}

        data={areas}

        getRowKey={(area) => area.id}

        caption="Danh sách khu vực"

        loading={loading}

        error={error}

        onRetry={retry}

        showPagination={false}

        summary={summary}

        className={hasRows ? "area-table" : ""}

        emptyTitle="Chưa có khu vực"

        emptyIcon={<MapPin size={24} />}

        emptyDescription="Chọn Thêm khu vực để tạo khu vực đầu tiên."
      />

      {/* Mobile */}
      {hasRows && (
        <div className="at-mobile">
          {areas.map((area) => (
            <article
              key={area.id}
              className="at-card"
            >
              <strong>{area.name}</strong>

              {area.description && (
                <p>{area.description}</p>
              )}

              <div className="at-line">
                {badge(area)}

                {edit(area)}
              </div>
            </article>
          ))}

          <p>{summary}</p>
        </div>
      )}

      {hasRows && (
        <small>
          Chỉ chọn khu vực đang hoạt động khi tạo
          hoặc chuyển bàn.
        </small>
      )}

      {/* Modal thêm hoặc chỉnh sửa */}
      {editor && (
        <AreaDialog
          area={
            editor === "new"
              ? undefined
              : editor
          }

          onClose={() => setEditor(null)}

          onDone={(message) => {
            // Đóng modal.
            setEditor(null);

            // Hiển thị thông báo.
            setNotice(message);

            // Tải lại danh sách.
            retry();
          }}
        />
      )}
    </section>
  );
}