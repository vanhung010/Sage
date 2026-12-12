import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  adminCategoriesApi,
} from "../../../api/admin-categories.api";

import type {
  AdminCategory,
} from "../../../api/admin-dishes.api";

import { getApiError } from "../../../api/error";

import { Button } from "../../../components/ui/Button";
import { FormField } from "../../../components/ui/FormField";
import { Input } from "../../../components/ui/Input";
import { Switch } from "../../../components/ui/Switch/Switch";

type Props = {
  // Không truyền category thì mở form thêm mới.
  category?: AdminCategory;

  // Đóng modal.
  onClose: () => void;

  // Thông báo cho component cha khi lưu thành công.
  onSaved: () => void;
};

export function CategoryDialog({
  category,
  onClose,
  onSaved,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Mở modal khi component được render.
  useEffect(() => {
    const node = dialog.current!;

    node.showModal();

    return () => node.close();
  }, []);

  async function submit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    // Ngăn gửi nhiều request liên tiếp.
    if (saving) return;

    const form = new FormData(event.currentTarget);

    const name = String(
      form.get("name") ?? "",
    ).trim();

    const displayOrder = Number(
      form.get("displayOrder"),
    );

    if (!name) {
      setError("Tên danh mục không được để trống.");
      return;
    }

    setError("");
    setSaving(true);

    try {
      if (category) {
        // Checkbox khi tắt sẽ không có trong FormData.
        const active = form.has("active");

        // Chỉ lấy những trường đã thay đổi.
        const changes = {
          ...(name !== category.name && {
            name,
          }),

          ...(displayOrder !== category.displayOrder && {
            displayOrder,
          }),

          ...(active !== category.active && {
            active,
          }),
        };

        // Backend không chấp nhận PATCH rỗng.
        if (!Object.keys(changes).length) {
          return onClose();
        }

        await adminCategoriesApi.update(
          category.id,
          changes,
        );
      } else {
        // Tạo danh mục mới.
        await adminCategoriesApi.create({
          name,
          displayOrder,
        });
      }

      onSaved();
    } catch (cause) {
      const apiError = getApiError(cause);

      setError(
        apiError.code === "DUPLICATE_CATEGORY_NAME"
          ? "Tên danh mục đã tồn tại."
          : apiError.message,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="category-dialog"
      aria-labelledby="category-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!saving) {
          onClose();
        }
      }}
    >
      <form onSubmit={submit}>
        <h2 id="category-title">
          {category
            ? "Chỉnh sửa danh mục"
            : "Thêm danh mục"}
        </h2>

        <p>
          {category
            ? `Cập nhật thông tin của danh mục ${category.name}.`
            : "Đặt tên và thứ tự xuất hiện trên thực đơn."}
        </p>

        {/* Tên danh mục */}
        <FormField
          label="Tên danh mục"
          htmlFor="category-name"
          required
        >
          <Input
            id="category-name"
            name="name"
            required
            maxLength={100}
            defaultValue={category?.name}
            placeholder="Ví dụ: Món chính"
            disabled={saving}
          />
        </FormField>

        {/* Thứ tự hiển thị */}
        <FormField
          label="Thứ tự hiển thị"
          htmlFor="category-order"
          required
          supportingText={
            category
              ? undefined
              : "Nhập số nguyên từ 0 trở lên."
          }
        >
          <Input
            id="category-order"
            name="displayOrder"
            type="number"
            required
            min={0}
            max={2147483647}
            step={1}
            defaultValue={category?.displayOrder ?? 0}
            disabled={saving}
          />
        </FormField>

        {/* Chỉ hiển thị khi chỉnh sửa */}
        {category && (
          <Switch
            name="active"
            label="Đang hoạt động"
            defaultChecked={category.active}
            disabled={saving}
          />
        )}

        {/* Hiển thị lỗi từ backend */}
        {error && (
          <p role="alert">
            {error}
          </p>
        )}

        <footer>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={saving}
          >
            Hủy
          </Button>

          <Button
            type="submit"
            loading={saving}
          >
            {category
              ? "Lưu thay đổi"
              : "Tạo danh mục"}
          </Button>
        </footer>
      </form>
    </dialog>
  );
}