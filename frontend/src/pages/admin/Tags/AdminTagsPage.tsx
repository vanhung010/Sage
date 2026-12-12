import {
  useEffect,
  useState,
} from "react";

import { Plus } from "lucide-react";

import {
  adminTagsApi,
} from "../../../api/admin-tags.api";

import { getApiError } from "../../../api/error";

import { Button } from "../../../components/ui/Button";

import {
  DataTable,
  DataTableText,
  type DataTableColumn,
} from "../../../components/ui/DataTable";

import {
  FeedbackAlert,
} from "../../../components/ui/FeedbackAlert";

import type { Tag } from "../../../types/menu";

import { AdminMenuTabs } from "../AdminMenuTabs";

import {
  TagDialog,
  type TagNotice,
} from "./TagDialog";

import "./AdminTagsPage.css";

export function AdminTagsPage() {
  // Danh sách nhãn.
  const [rows, setRows] = useState<Tag[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // Dùng để tải lại danh sách.
  const [revision, setRevision] = useState(0);

  // null: đóng dialog
  // "new": thêm mới
  // Tag: chỉnh sửa
  const [editor, setEditor] = useState<
    Tag | "new" | null
  >(null);

  // Thông báo thành công.
  const [notice, setNotice] = useState<
    TagNotice | null
  >(null);

  function refresh() {
    setLoading(true);
    setError("");

    setRevision((value) => value + 1);
  }

  // =========================
  // LẤY DANH SÁCH NHÃN
  // =========================

  useEffect(() => {
    const request = new AbortController();

    const { signal } = request;

    adminTagsApi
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

    return () => request.abort();
  }, [revision]);

  function openEditor(value: Tag | "new") {
    setNotice(null);
    setEditor(value);
  }

  // =========================
  // KHAI BÁO CỘT CỦA BẢNG
  // =========================

  const columns: DataTableColumn<Tag>[] = [
    {
      id: "name",
      header: "Tên nhãn",
      width: 180,

      render: (tag) => (
        <DataTableText primary={tag.name} />
      ),
    },

    {
      id: "actions",
      header: "Thao tác",
      width: 108,
      align: "center",

      // Chỉ có nút Sửa.
      render: (tag) => (
        <Button
          type="button"
          variant="ghost"

          aria-label={`Sửa nhãn ${tag.name}`}

          onClick={() => openEditor(tag)}
        >
          Sửa
        </Button>
      ),
    },
  ];

  // =========================
  // GIAO DIỆN
  // =========================

  return (
    <section className="admin-dishes admin-tags">
      <header className="admin-dishes__heading">
        <div>
          <h1>Nhãn món ăn</h1>

          <p>
            Tạo nhãn và gán nhiều nhãn cho từng món ăn.
          </p>
        </div>

        <Button
  type="button"
  leadingIcon={<Plus size={20} />}
  onClick={() => openEditor("new")}
>
  Thêm nhãn
</Button>
      </header>

      {/* Thanh chuyển tab */}
      <AdminMenuTabs />

      {/* Thông báo khi thao tác thành công */}
      {notice && (
        <FeedbackAlert
          variant="success"
          {...notice}
        />
      )}

      {/* Thông báo hướng dẫn */}
      <FeedbackAlert
        variant="info"
        title="Quản lý nhãn món"
        message="Bạn có thể đổi tên nhãn. Chỉ xóa được nhãn chưa gán cho món ăn."
      />

      {/* Bảng danh sách */}
      <DataTable
        columns={columns}
        data={rows}
        getRowKey={(tag) => tag.id}

        caption="Danh sách nhãn món"

        summary={`${rows.length} nhãn món`}

        showPagination={false}

        loading={loading}
        loadingRows={4}

        error={error || undefined}
        onRetry={refresh}

        emptyTitle="Chưa có nhãn món"
        emptyDescription="Chọn Thêm nhãn để tạo nhãn đầu tiên."
      />

      {/* Dialog thêm hoặc chỉnh sửa */}
      {editor !== null && (
        <TagDialog
          tag={
            editor === "new"
              ? undefined
              : editor
          }

          onClose={() => setEditor(null)}

          onDone={(result) => {
            // Đóng dialog.
            setEditor(null);

            // Hiển thị thông báo.
            setNotice(result);

            // Tải lại danh sách.
            refresh();
          }}
        />
      )}
    </section>
  );
}