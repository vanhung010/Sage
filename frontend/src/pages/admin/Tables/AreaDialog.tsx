import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { CircleX } from "lucide-react";

import {
  areasApi,
  type AreaInput,
} from "../../../api/admin-areas.api";

import type {
  Area,
} from "../../../api/admin-tables.api";

import { getApiError } from "../../../api/error";

import {
  AppFeedbackModal,
} from "../../../components/ui/AppFeedbackModal";

import { Button } from "../../../components/ui/Button";
import { FormField } from "../../../components/ui/FormField";
import { Input } from "../../../components/ui/Input";
import { Textarea } from "../../../components/ui/Textarea";
import { IconButton } from "../../../components/ui/IconButton";

// Nội dung thông báo thành công.
export type AreaNotice = {
  title: string;
  message: string;
};

type Props = {
  area?: Area;

  onClose: () => void;

  onDone: (notice: AreaNotice) => void;
};

export function AreaDialog({
  area,
  onClose,
  onDone,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Dữ liệu biểu mẫu.
  const [name, setName] = useState(
    area?.name ?? ""
  );

  const [description, setDescription] = useState(
    area?.description ?? ""
  );

  // Lỗi riêng của trường tên khu vực.
  const [nameError, setNameError] = useState("");

  // Lỗi chung khi gọi API.
  const [error, setError] = useState("");

  // Trạng thái đang gửi request.
  const [busy, setBusy] = useState(false);

  // Hiển thị modal xác nhận đổi trạng thái.
  const [confirm, setConfirm] = useState(false);

  // Mở và đóng dialog.
  useEffect(() => {
    const node = dialog.current;

    if (!node || confirm) return;

    const previous = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    node.showModal();

    return () => {
      node.close();

      document.body.style.overflow = previous;
    };
  }, [confirm]);

  // Chuẩn hóa dữ liệu.
  const data: AreaInput = {
    name: name.trim(),
    description: description.trim(),
  };

  // Chỉ gửi những trường đã thay đổi.
  const patch: Partial<AreaInput> = {};

  if (data.name !== area?.name) {
    patch.name = data.name;
  }

  if (
    data.description !==
    (area?.description ?? "")
  ) {
    patch.description = data.description;
  }

  // Kiểm tra biểu mẫu có thay đổi hay chưa.
  const dirty = Object.keys(patch).length > 0;

  // =========================
  // THÊM HOẶC CHỈNH SỬA
  // =========================

  async function save(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (busy || (area && !dirty)) return;

    setError("");

    if (!data.name) {
      setNameError(
        "Tên khu vực không được để trống."
      );

      return;
    }

    if (data.name.length > 100) {
      setNameError(
        "Tên khu vực tối đa 100 ký tự."
      );

      return;
    }

    setBusy(true);
    setNameError("");

    try {
      const saved = area
        ? await areasApi.update(area.id, patch)
        : await areasApi.create(data);

      onDone({
        title: area
          ? "Đã cập nhật khu vực"
          : "Đã tạo khu vực",

        message: area
          ? `Đã lưu thông tin khu vực ${saved.name}.`
          : `Khu vực ${saved.name} đã sẵn sàng để thêm bàn.`,
      });
    } catch (cause) {
      const e = getApiError(cause);

      // Backend trả về 409 khi trùng tên.
      if (e.code === "AREA_NAME_ALREADY_EXISTS") {
        setNameError(
          "Tên khu vực đã tồn tại. Vui lòng dùng tên khác."
        );
      } else if (e.code === "INVALID_AREA_NAME") {
        setNameError(e.message);
      } else {
        setError(
          e.message || "Không thể lưu khu vực."
        );
      }
    } finally {
      setBusy(false);
    }
  }

  // =========================
  // THAY ĐỔI TRẠNG THÁI
  // =========================

  async function changeStatus() {
    if (
      !area ||
      busy ||
      dirty ||
      !confirm
    ) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      const saved = await areasApi.setActive(
        area.id,
        !area.active,
      );

      onDone({
        title: saved.active
          ? "Đã kích hoạt lại khu vực"
          : "Đã ngừng dùng khu vực",

        message: saved.active
          ? `Bạn có thể tạo hoặc chuyển bàn vào khu vực ${saved.name}. Trạng thái các bàn hiện có được giữ nguyên.`
          : `Bạn không thể tạo hoặc chuyển bàn vào khu vực ${saved.name}. Trạng thái các bàn hiện có được giữ nguyên.`,
      });
    } catch (cause) {
      setError(
        getApiError(cause).message ||
        "Không thể đổi trạng thái khu vực."
      );
    } finally {
      setBusy(false);
    }
  }

  function backToForm() {
    if (busy) return;

    setError("");
    setConfirm(false);
  }

  const action = area?.active
    ? "Ngừng sử dụng"
    : "Kích hoạt lại";

  // =========================
  // MODAL XÁC NHẬN
  // =========================

  if (confirm && area) {
    return (
      <AppFeedbackModal
        open
        loading={busy}

        className="area-confirm"

        showCloseButton={false}

        severity={
          area.active
            ? "destructive"
            : "confirm"
        }

        title={`${action} khu vực ${area.name}?`}

        description={
          area.active
            ? "Không thể tạo hoặc chuyển bàn vào khu vực này. Trạng thái các bàn hiện có không tự thay đổi."

            : "Bạn có thể tạo hoặc chuyển bàn vào khu vực này. Các bàn đang tạm ngưng sẽ không tự kích hoạt lại."
        }

        primaryButtonLabel={action}

        secondaryButtonLabel="Quay lại"

        onClose={backToForm}

        onPrimaryAction={changeStatus}
      >
        {!busy && (
          <IconButton
            className="area-confirm-close"

            size="sm"
            variant="ghost"

            aria-label="Đóng"

            icon={<CircleX size={16} />}

            onClick={backToForm}
          />
        )}

        {error && (
          <p className="area-error" role="alert">
            {error}
          </p>
        )}
      </AppFeedbackModal>
    );
  }

  // =========================
  // MODAL THÊM VÀ CHỈNH SỬA
  // =========================

  return (
    <dialog
      ref={dialog}

      className="area-dialog"

      aria-labelledby="area-title"

      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onClose();
      }}
    >
      <form
        noValidate
        onSubmit={save}
        aria-busy={busy}
      >
        <h2 id="area-title">
          {area
            ? "Chỉnh sửa khu vực"
            : "Thêm khu vực"}
        </h2>

        <p aria-live="polite">
          {nameError
            ? "Kiểm tra lại thông tin trước khi lưu."

            : area
              ? `Cập nhật thông tin khu vực ${area.name}.`

              : "Khu vực mới sẽ ở trạng thái đang hoạt động."}
        </p>

        {/* Tên khu vực */}
        <FormField
          label="Tên khu vực"
          htmlFor="area-name"
          required

          supportingText={
            nameError
              ? undefined
              : "Tên duy nhất, tối đa 100 ký tự."
          }
        >
          <Input
            id="area-name"

            required
            maxLength={100}

            value={name}

            disabled={busy}

            error={!!nameError}

            placeholder="Ví dụ: Sân vườn"

            aria-describedby={
              nameError
                ? "area-name-error"
                : undefined
            }

            onChange={(event) => {
              setName(event.target.value);

              setNameError("");
            }}
          />

          {nameError && (
            <p
              id="area-name-error"
              className="area-error"
              role="alert"
            >
              {nameError}
            </p>
          )}
        </FormField>

        {/* Mô tả */}
        <FormField
          label="Mô tả"
          htmlFor="area-description"
        >
          <Textarea
            id="area-description"

            value={description}

            disabled={busy}

            placeholder="Mô tả không gian và đặc điểm phục vụ"

            onChange={(event) =>
              setDescription(event.target.value)
            }
          />
        </FormField>

        {/* Lỗi API */}
        {error && (
          <p className="area-error" role="alert">
            {error}
          </p>
        )}

        {area && dirty && (
          <p>
            Hãy lưu thay đổi trước khi đổi trạng thái khu vực.
          </p>
        )}

        {/* Các nút thao tác */}
        <footer>
          {/* Chỉ hiển thị khi chỉnh sửa */}
          {area && (
            <Button
              type="button"

              variant={
                area.active
                  ? "destructive"
                  : "outline"
              }

              disabled={busy || dirty}

              onClick={() => {
                setError("");

                setConfirm(true);
              }}
            >
              {action}
            </Button>
          )}

          <div className="area-buttons">
            <Button
              type="button"

              variant="outline"

              disabled={busy}

              onClick={onClose}
            >
              Hủy
            </Button>

            <Button
              type="submit"

              loading={busy}

              disabled={!!area && !dirty}
            >
              {area
                ? "Lưu thay đổi"
                : "Tạo khu vực"}
            </Button>
          </div>
        </footer>
      </form>
    </dialog>
  );
}