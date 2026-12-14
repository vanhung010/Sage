import {
  useState,
  type FormEvent,
} from "react";

import {
  ChevronLeft,
  CirclePause,
  CirclePlay,
  Pencil,
} from "lucide-react";

import {
  tablesApi,
  type AdminTable,
  type Area,
  type TableInput,
} from "../../../api/admin-tables.api";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  FeedbackAlert,
} from "../../../components/ui/FeedbackAlert";
import { getApiError } from "../../../api/error";

import {
  AppFeedbackModal,
} from "../../../components/ui/AppFeedbackModal";

import { Button } from "../../../components/ui/Button";
import { FormField } from "../../../components/ui/FormField";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";

import { TableStatus } from "./TableList";

type Props = {
  table?: AdminTable;
  areas: Area[];

  detail: boolean;

  onBack: () => void;
  onEdit: () => void;
  onSaved: (message: string) => void;
};

export function TableEditor({
  table,
  areas,
  detail,
  onBack,
  onEdit,
  onSaved,
}: Props) {

  const { state, search } = useLocation();

const navigate = useNavigate();

// Dữ liệu bàn đã nhập trước khi chuyển
// sang giao diện quản lý khu vực.
const draft: {
  code: string;
  min: string;
  max: string;
} | undefined = table
  ? undefined
  : state?.tableDraft;


const [code, setCode] = useState(
  table?.code ?? draft?.code ?? ""
);

  const [areaId, setAreaId] = useState(
    String(table?.area.id ?? "")
  );

 const [min, setMin] = useState(
  String(
    table?.minCapacity ?? draft?.min ?? 1
  )
);


const [max, setMax] = useState(
  String(
    table?.maxCapacity ?? draft?.max ?? 4
  )
);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  // status: xác nhận thay đổi trạng thái.
  // leave: xác nhận bỏ thay đổi chưa lưu.
  const [confirm, setConfirm] = useState<
    "status" | "leave" | null
  >(null);

  const area = areas.find(
    (item) => item.id === Number(areaId)
  );

  // Chỉ cho chọn khu vực đang hoạt động.
  // Vẫn hiển thị khu vực hiện tại nếu đã ngừng dùng.
  const choices = areas.filter(
    (item) =>
      item.active || item.id === table?.area.id
  );

  const action = table?.active
    ? "Ngưng bàn"
    : "Tiếp tục dùng bàn";

  const title = detail
    ? `Chi tiết bàn ${table?.code}`
    : table
      ? "Chỉnh sửa bàn"
      : "Thêm bàn";

  const data: TableInput = {
    code: code.trim(),
    areaId: Number(areaId),
    minCapacity: Number(min),
    maxCapacity: Number(max),
  };

  // Chỉ gửi những trường được chỉnh sửa.
  const patch: Partial<TableInput> = {};

  if (data.code !== table?.code) {
    patch.code = data.code;
  }

  if (data.areaId !== table?.area.id) {
    patch.areaId = data.areaId;
  }

  if (data.minCapacity !== table?.minCapacity) {
    patch.minCapacity = data.minCapacity;
  }

  if (data.maxCapacity !== table?.maxCapacity) {
    patch.maxCapacity = data.maxCapacity;
  }

  // Kiểm tra biểu mẫu có thay đổi chưa.
  const dirty = table
    ? Object.keys(patch).length > 0
    : !!(
        code ||
        areaId ||
        min !== "1" ||
        max !== "4"
      );

  const validRange =
    Number(min) >= 1 &&
    Number(max) >= Number(min);

  // Quay lại danh sách.
  function back() {
    if (!detail && dirty) {
      setConfirm("leave");
    } else {
      onBack();
    }
  }

  // =========================
  // TẠO HOẶC CẬP NHẬT BÀN
  // =========================

  async function save(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (busy || detail) return;

    if (!data.code) {
      setError("Vui lòng nhập mã bàn.");
      return;
    }

    if (
      !area ||
      (!area.active && area.id !== table?.area.id)
    ) {
      setError("Chọn một khu vực đang hoạt động.");
      return;
    }

    if (!validRange) {
      setError(
        "Sức chứa tối đa phải bằng hoặc lớn hơn sức chứa tối thiểu."
      );

      return;
    }

    if (table && !dirty) return;

    setBusy(true);
    setError("");

    try {
      const result = table
        ? await tablesApi.update(table.id, patch)
        : await tablesApi.create(data);

      onSaved(
        `Đã ${table ? "cập nhật" : "thêm"} bàn ${result.code}.`
      );
    } catch (cause) {
      const apiError = getApiError(cause);

      setError(
        apiError.code === "TABLE_CODE_ALREADY_EXISTS"
          ? "Mã bàn đã tồn tại."
          : apiError.message
      );
    } finally {
      setBusy(false);
    }
  }

  // =========================
  // THAY ĐỔI TRẠNG THÁI BÀN
  // =========================

  async function changeStatus() {
    if (
      !table ||
      busy ||
      dirty ||
      confirm !== "status"
    ) {
      return;
    }

    setError("");
    setBusy(true);

    try {
      const result = await tablesApi.setActive(
        table.id,
        !table.active,
      );

      onSaved(
        `Bàn ${result.code} đã ${
          result.active
            ? "hoạt động trở lại"
            : "tạm ngưng"
        }.`
      );
    } catch (cause) {
      setError(
        getApiError(cause).message ||
        "Không thể thay đổi trạng thái bàn."
      );
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  // =========================
  // GIAO DIỆN
  // =========================

  return (
    <section className="at-page">
      <header>
        <h1>{title}</h1>

        {!detail && (
          <p>
            {table ? "Cập nhật" : "Nhập"} mã bàn,
            khu vực và khoảng sức chứa.
          </p>
        )}
      </header>

      <Button
        variant="ghost"
        disabled={busy}
        onClick={back}

        leadingIcon={<ChevronLeft size={20} />}
      >
        Quay lại danh sách
      </Button>


      {!table && !choices.length && (
  <>
    <div className="area-warning">
      <FeedbackAlert
        variant="info"

        title="Chưa có khu vực đang hoạt động"

        message="Hãy thêm hoặc kích hoạt lại khu vực trước khi tạo bàn. Thông tin đã nhập sẽ được giữ khi bạn chọn Quay lại thêm bàn."
      />
    </div>

    <Button
      type="button"

      variant="outline"

      onClick={() =>
        navigate("/admin/tables/areas" + search, {
          state: {
            tableDraft: {
              code,
              min,
              max,
            },
          },
        })
      }
    >
      Quản lý khu vực
    </Button>
  </>
)}

      <form
        className="at-form"
        onSubmit={save}
      >
        <div className="at-grid">
          {/* Thông tin bàn */}
          <div className="at-card">
            <header>
              <h2>Thông tin bàn</h2>

              {!detail && (
                <p>Các trường có dấu * là bắt buộc.</p>
              )}
            </header>

            {detail && table ? (
              // Giao diện xem chi tiết.
              <dl>
                <dt>Mã bàn</dt>
                <dd>{table.code}</dd>

                <dt>Khu vực</dt>
                <dd>{table.area.name}</dd>

                <dt>Sức chứa tối thiểu</dt>
                <dd>{table.minCapacity} khách</dd>

                <dt>Sức chứa tối đa</dt>
                <dd>{table.maxCapacity} khách</dd>
              </dl>
            ) : (
              <>
                {/* Mã bàn */}
                <FormField
                  label="Mã bàn"
                  htmlFor="table-code"
                  required
                  supportingText="Mã duy nhất, tối đa 20 ký tự."
                >
                  <Input
                    id="table-code"
                    required
                    maxLength={20}

                    value={code}
                    placeholder="Ví dụ T01"

                    disabled={busy}

                    onChange={(event) =>
                      setCode(event.target.value)
                    }
                  />
                </FormField>

                {/* Khu vực */}
                <FormField
                  label="Khu vực"
                  htmlFor="table-area"
                  required
                >
                  <Select
                    id="table-area"

                    value={areaId}

                    placeholder={
                      choices.length
                        ? "Chọn khu vực"
                        : "Chưa có khu vực"
                    }

                    disabled={busy || !choices.length}

                    onValueChange={setAreaId}

                    options={choices.map((item) => ({
                      value: String(item.id),

                      disabled: !item.active,

                      label:
                        item.name +
                        (item.active
                          ? ""
                          : " (ngừng dùng)"),
                    }))}
                  />
                </FormField>
                {/* Sức chứa */}
                <div className="at-pair">
                  <FormField
                    label="Sức chứa tối thiểu"
                    required
                    htmlFor="table-min"
                    supportingText="Ít nhất 1 khách."
                  >
                    <Input
                      id="table-min"
                      required
                      type="number"
                      min={1}
                      max={32767}

                      value={min}
                      disabled={busy}

                      onChange={(event) =>
                        setMin(event.target.value)
                      }
                    />
                  </FormField>

                  <FormField
                    label="Sức chứa tối đa"
                    required
                    htmlFor="table-max"
                    supportingText="Không nhỏ hơn sức chứa tối thiểu."
                  >
                    <Input
                      id="table-max"
                      required
                      type="number"
                      min={1}
                      max={32767}

                      value={max}
                      disabled={busy}

                      onChange={(event) =>
                        setMax(event.target.value)
                      }
                    />
                  </FormField>
                </div>
              </>
            )}
          </div>

          {/* Khối thông tin bên phải */}
          <aside className="at-card">
            <header>
              <h2>Khoảng sức chứa</h2>

              <p>
                Dùng để chọn bàn phù hợp với số khách.
              </p>
            </header>

            <strong>
              {validRange
                ? `Bàn dành cho ${min}–${max} khách`
                : "Kiểm tra lại khoảng sức chứa"}
            </strong>

            <p>
              Sức chứa không cho biết bàn đang trống
              hay đã có khách.
            </p>

            {table && (
              <TableStatus active={table.active} />
            )}

            {/* Chỉ hiển thị khi chỉnh sửa bàn */}
            {table && !detail && (
              <>
                <Button
                  type="button"

                  variant={
                    table.active
                      ? "destructive"
                      : "outline"
                  }

                  disabled={
                    busy ||
                    dirty ||
                    (!table.active && !area?.active)
                  }

                  leadingIcon={
                    table.active
                      ? <CirclePause size={18} />
                      : <CirclePlay size={18} />
                  }

                  onClick={() => setConfirm("status")}
                >
                  {action}
                </Button>

                <p>
                  {dirty
                    ? "Hãy lưu thay đổi trước khi đổi trạng thái bàn."

                    : !table.active && !area?.active
                      ? "Chuyển bàn sang khu vực đang hoạt động và lưu trước khi tiếp tục dùng bàn."

                      : table.active
                        ? "Tạm ngưng bàn không tự hủy các đơn đã đặt."

                        : "Các lịch bảo trì hiện có vẫn được giữ nguyên."}
                </p>
              </>
            )}
          </aside>
        </div>

        {/* Hiển thị lỗi */}
        {error && (
          <p className="at-error" role="alert">
            {error}
          </p>
        )}

        {/* Nút thao tác */}
        <footer className="at-actions">
          {detail ? (
            <Button
              type="button"

              leadingIcon={<Pencil size={18} />}

              onClick={onEdit}
            >
              Sửa
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={back}
              >
                Hủy
              </Button>

              <Button
                type="submit"

                loading={busy && !confirm}

                disabled={
                  busy ||
                  !choices.length ||
                  (!!table && !dirty)
                }
              >
                {table
                  ? "Lưu thay đổi"
                  : "Thêm bàn"}
              </Button>
            </>
          )}
        </footer>
      </form>

      {/* Modal xác nhận */}
      {confirm && (
        <AppFeedbackModal
          open

          loading={busy}

          severity="confirm"

          title={
            confirm === "leave"
              ? "Bỏ thay đổi chưa lưu?"
              : `${action} ${table?.code}?`
          }

          description={
            confirm === "leave"
              ? "Thông tin vừa nhập sẽ bị mất."

              : table?.active
                ? "Bàn sẽ ngừng nhận đặt chỗ mới. Các đơn hiện có vẫn được giữ nguyên."

                : "Bàn có thể nhận đặt chỗ mới ngoài các khoảng đã đặt hoặc bảo trì."
          }

          primaryVariant={
            confirm === "leave" || table?.active
              ? "destructive"
              : "primary"
          }

          primaryButtonLabel={
            confirm === "leave"
              ? "Bỏ thay đổi"
              : action
          }

          secondaryButtonLabel="Quay lại"

          onClose={() => {
            if (!busy) {
              setConfirm(null);
            }
          }}

          onPrimaryAction={
            confirm === "leave"
              ? onBack
              : changeStatus
          }
        />
      )}
    </section>
  );
}