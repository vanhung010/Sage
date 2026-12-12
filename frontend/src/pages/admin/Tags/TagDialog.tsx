import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {adminTagsApi,} from "../../../api/admin-tags.api";

import { getApiError } from "../../../api/error";

import {
  AppFeedbackModal,
} from "../../../components/ui/AppFeedbackModal";

import { Button } from "../../../components/ui/Button";
import { FormField } from "../../../components/ui/FormField";
import { Input } from "../../../components/ui/Input";

import type { Tag } from "../../../types/menu";

import "./TagDialog.css";

// Dữ liệu thông báo trả về cho component cha.
export type TagNotice = {
  title: string;
  message: string;
};

type Props = {
  // Có tag thì chỉnh sửa, không có thì thêm mới.
  tag?: Tag;

  onClose: () => void;

  onDone: (notice: TagNotice) => void;
};

export function TagDialog({
  tag,
  onClose,
  onDone,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Quản lý giao diện hiện tại của dialog.
  const [step, setStep] = useState<
    "edit" | "confirm" | "blocked"
  >("edit");

  // Lưu tên đang nhập.
  const [name, setName] = useState(tag?.name ?? "");

  // Trạng thái gửi request.
  const [busy, setBusy] = useState(false);

  // Thông báo lỗi.
  const [error, setError] = useState("");

  useEffect(() => {
    const node = dialog.current;

    if (!node) return;

    node.showModal();

    return () => node.close();
  }, [step]);

  // Quay lại form chỉnh sửa.
  function back() {
    setError("");
    setStep("edit");
  }

  // =========================
  // THÊM HOẶC CHỈNH SỬA NHÃN
  // =========================

  async function save(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (busy) return;

    const value = name.trim();

    // Kiểm tra tên nhãn.
    if (!value) {
      setError("Tên nhãn không được để trống.");
      return;
    }

    // Không thay đổi tên thì không cần gọi API.
    if (value === tag?.name) {
      onClose();
      return;
    }

    setError("");
    setBusy(true);

    try {
      const saved = tag
        ? await adminTagsApi.rename(tag.id, value)
        : await adminTagsApi.create(value);

      onDone({
        title: tag
          ? "Đã đổi tên nhãn"
          : "Đã tạo nhãn",

        message: tag
          ? `Đã đổi “${tag.name}” thành “${saved.name}”.`
          : `Nhãn “${saved.name}” đã được tạo.`,
      });
    } catch (cause) {
      const e = getApiError(cause);

      setError(
        e.code === "DUPLICATE_TAG_NAME"
          ? "Tên nhãn đã tồn tại."
          : e.message,
      );
    } finally {
      setBusy(false);
    }
  }

  // =========================
  // XÓA NHÃN
  // =========================

  async function remove() {
    if (!tag || busy || step !== "confirm") {
      return;
    }

    setBusy(true);
    setError("");

    try {
      await adminTagsApi.remove(tag.id);

      onDone({
        title: "Đã xóa nhãn",
        message: `Nhãn “${tag.name}” đã được xóa.`,
      });
    } catch (cause) {
      const e = getApiError(cause);

      // Backend trả về 409 khi nhãn đang được sử dụng.
      if (e.code === "TAG_IN_USE") {
        setStep("blocked");
      } else {
        setError(e.message);
      }
    } finally {
      setBusy(false);
    }
  }

  // =========================
  // DIALOG KHÔNG THỂ XÓA
  // =========================

  if (tag && step === "blocked") {
    return (
      <AppFeedbackModal
        open
        severity="error"

        title="Chưa thể xóa nhãn"

        description={
          `Nhãn “${tag.name}” đang được gán cho món ăn. ` +
          "Hãy bỏ nhãn khỏi các món trước khi xóa."
        }

        showSecondaryButton={false}
        primaryButtonLabel="Đã hiểu"
        primaryVariant="primary"

        onClose={back}
        onPrimaryAction={back}
      />
    );
  }

  // =========================
  // DIALOG XÁC NHẬN XÓA
  // =========================

  if (tag && step === "confirm") {
    return (
      <AppFeedbackModal
        open
        severity="destructive"

        title={`Xóa nhãn “${tag.name}”?`}

        description={
          "Chỉ có thể xóa nhãn chưa gán cho món ăn. " +
          "Thao tác này không thể hoàn tác."
        }

        primaryButtonLabel="Xóa nhãn"
        secondaryButtonLabel="Quay lại"

        onClose={back}
        onPrimaryAction={remove}

        loading={busy}
        loadingLabel="Đang xóa…"
      >
        {error && (
          <p className="tag-error" role="alert">
            {error}
          </p>
        )}
      </AppFeedbackModal>
    );
  }

  // =========================
  // DIALOG THÊM HOẶC SỬA
  // =========================

  return (
    <dialog
      ref={dialog}
      className="tag-dialog"
      aria-labelledby="tag-title"

      onCancel={(event) => {
        event.preventDefault();

        if (!busy) {
          onClose();
        }
      }}
    >
      <form onSubmit={save}>
        <h2 id="tag-title">
          {tag
            ? "Chỉnh sửa nhãn món"
            : "Thêm nhãn món"}
        </h2>

        <p>
          {tag
            ? "Tên mới được áp dụng cho các món đang gắn nhãn này."
            : "Nhãn giúp khách nhận biết điểm nổi bật của món."}
        </p>

        <FormField
          label="Tên nhãn"
          htmlFor="tag-name"
          required

          supportingText={
            tag
              ? "Tối đa 50 ký tự."
              : "Tối đa 50 ký tự. Tên nhãn không được trùng."
          }
        >
          <Input
            id="tag-name"
            name="name"
            value={name}

            required
            maxLength={50}

            placeholder="Ví dụ: Theo mùa"
            disabled={busy}

            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
          />
        </FormField>

        {error && (
          <p className="tag-error" role="alert">
            {error}
          </p>
        )}

        <footer>
          {/* Chỉ hiển thị nút xóa khi chỉnh sửa */}
          {tag && (
            <Button
              type="button"
              variant="ghost"
              className="tag-dialog__delete"
              disabled={busy}

              onClick={() => {
                setError("");
                setStep("confirm");
              }}
            >
              Xóa nhãn
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={busy}
          >
            Hủy
          </Button>

          <Button
            type="submit"
            loading={busy}
          >
            {tag ? "Lưu thay đổi" : "Tạo nhãn"}
          </Button>
        </footer>
      </form>
    </dialog>
  );
}