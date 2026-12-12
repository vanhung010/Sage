import { useEffect, useState } from "react";

import { Plus } from "lucide-react";

import {
  adminCategoriesApi,
} from "../../../api/admin-categories.api";

import type {
  AdminCategory,
} from "../../../api/admin-dishes.api";

import { getApiError } from "../../../api/error";

import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";

import {
  DataTable,
  DataTableText,
  type DataTableColumn,
} from "../../../components/ui/DataTable";

import { Toast } from "../../../components/ui/Toast";

import { AdminMenuTabs } from "../AdminMenuTabs";
import { CategoryDialog } from "./CategoryDialog";

import "./AdminCategoriesPage.css";

export function AdminCategoriesPage() {
  // Danh sách danh mục.
  const [rows, setRows] = useState<AdminCategory[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Thay đổi revision để tải lại danh sách.
  const [revision, setRevision] = useState(0);

  // null: đóng modal
  // "new": thêm danh mục
  // AdminCategory: sửa danh mục
  const [editor, setEditor] = useState<
    AdminCategory | "new" | null
  >(null);

  // Thông báo thành công.
  const [notice, setNotice] = useState("");

  function openEditor(value: AdminCategory | "new") {
    setNotice("");
    setEditor(value);
  }

  // Tải lại danh sách sau khi lưu hoặc khi thử lại.
  function refresh() {
    setLoading(true);
    setError("");

    setRevision((value) => value + 1);
  }

  useEffect(() => {
    const request = new AbortController();

    const { signal } = request;

    adminCategoriesApi
      .list(signal)
      .then((data) => {
        if (!signal.aborted) {
          setRows(data);
        }
      })
      .catch((cause) => {
        if (!signal.aborted) {
          setError(getApiError(cause).message);
        }
      })
      .finally(() => {
        if (!signal.aborted) {
          setLoading(false);
        }
      });

    // Hủy request khi chuyển trang.
    return () => request.abort();
  }, [revision]);

  // Khai báo các cột của bảng.
  const columns: DataTableColumn<AdminCategory>[] = [
    {
      id: "name",
      header: "Tên danh mục",
      width: 320,

      render: (row) => (
        <DataTableText primary={row.name} />
      ),
    },

    {
      id: "order",
      header: "Thứ tự hiển thị",
      width: 150,

      render: (row) => row.displayOrder,
    },

    {
      id: "active",
      header: "Trạng thái",
      width: 160,

      render: (row) => (
        <Badge
          variant={row.active ? "active" : "inactive"}
          label={row.active ? "Đang dùng" : "Ngừng dùng"}
        />
      ),
    },

    {
      id: "actions",
      header: "Thao tác",
      width: 120,
      align: "center",

      // Chỉ giữ nút Sửa.
      render: (row) => (
        <Button
          type="button"
          variant="ghost"
          aria-label={`Sửa danh mục ${row.name}`}
          onClick={() => openEditor(row)}
        >
          Sửa
        </Button>
      ),
    },
  ];

  return (
    <section className="admin-dishes">
      {/* Thông báo thành công */}
      {notice && (
        <Toast
          message={notice}
          onDismiss={() => setNotice("")}
        />
      )}

      {/* Tiêu đề */}
      <header className="admin-dishes__heading">
        <div>
          <h1>Danh mục món ăn</h1>

          <p>
            Tổ chức thực đơn theo nhóm và thứ tự hiển thị.
          </p>
        </div>

        <Button
          type="button"
          leadingIcon={<Plus size={20} />}
          onClick={() => openEditor("new")}
        >
          Thêm danh mục
        </Button>
      </header>

      {/* Thanh điều hướng */}
      <AdminMenuTabs />

      {/* Bảng danh mục */}
      <DataTable
        columns={columns}
        data={rows}
        getRowKey={(row) => row.id}
        caption="Danh sách danh mục"

        loading={loading}
        loadingRows={5}

        error={error || undefined}
        onRetry={refresh}

        showPagination={false}
        summary={`${rows.length} danh mục`}

        emptyTitle="Chưa có danh mục"
        emptyDescription="Chọn Thêm danh mục để tạo danh mục đầu tiên."
      />

      <small>
        Thứ tự nhỏ được hiển thị trước.
      </small>

      {/* Modal thêm hoặc sửa */}
      {editor !== null && (
        <CategoryDialog
          category={
            editor === "new" ? undefined : editor
          }

          onClose={() => setEditor(null)}

          onSaved={() => {
            setNotice(
              editor === "new"
                ? "Đã thêm danh mục."
                : "Đã cập nhật danh mục.",
            );

            setEditor(null);

            refresh();
          }}
        />
      )}
    </section>
  );
}