import {
  useState,
  type ReactNode,
} from "react";

import {
  CalendarDays,
  Plus,
} from "lucide-react";

import {
  restaurantApi,
  type ClosedDay,
} from "../../../api/admin-restaurant.api";

import {
  getApiError,
} from "../../../api/error";

import {
  AppFeedbackModal,
} from "../../../components/ui/AppFeedbackModal";

import {
  DataTable,
  type DataTableColumn,
} from "../../../components/ui/DataTable";

import {
  Button,
} from "../../../components/ui/Button";

import {
  DateInput,
} from "../../../components/ui/DateInput";

import {
  FeedbackAlert,
} from "../../../components/ui/FeedbackAlert";

import {
  Textarea,
} from "../../../components/ui/Textarea";

import {
  FormField,
} from "../../../components/ui/FormField";

import {
  RestaurantSection,
  type Notice,
} from "./RestaurantSection";

import {
  dateText,
  vietnamToday,
  weekday,
} from "./restaurant";

import {
  useRestaurantData,
  useSave,
} from "./useRestaurant";


// ======================================================
// KIỂU DỮ LIỆU MODAL
// ======================================================

type Dialog =
  | {
      kind: "add";
    }
  | {
      kind: "edit" | "delete";
      day: ClosedDay;
    };


// ======================================================
// COMPONENT HIỂN THỊ NGÀY NGHỈ
// ======================================================

function DateLabel({
  date,
}: {
  date: string;
}) {
  const [, month, day] = date.split("-");

  return (
    <div className="rst-date">

      <div aria-hidden="true">
        <b>{day}</b>

        Thg {Number(month)}
      </div>

      <div>
        <strong>
          {weekday(date)}
        </strong>

        <time dateTime={date}>
          {dateText(date)}
        </time>
      </div>

    </div>
  );
}


// ======================================================
// COMPONENT DANH SÁCH NGÀY NGHỈ
// ======================================================

export function SpecialClosedDays({
  children,
}: {
  children: ReactNode;
}) {
  const {
    value,
    setValue,
    error,
    retry,
  } = useRestaurantData(
    restaurantApi.holidays,
  );

  const [dialog, setDialog] = useState<Dialog>();

  const [notice, setNotice] = useState<Notice>();


  // ====================================================
  // MỞ MODAL
  // ====================================================

  function open(next: Dialog) {
    setNotice(undefined);
    setDialog(next);
  }


  // ====================================================
  // NÚT THÊM NGÀY NGHỈ
  // ====================================================

  const addButton = (
    <Button
      leadingIcon={<Plus size={20} />}

      onClick={() => {
        open({ kind: "add" });
      }}
    >
      <span className="rst-wide">
        Thêm ngày nghỉ
      </span>

      <span className="rst-small">
        Thêm ngày
      </span>
    </Button>
  );


  // ====================================================
  // NÚT THAO TÁC TRONG BẢNG
  // ====================================================

  function actions(day: ClosedDay) {
    const date = dateText(day.closedDate);

    return (
      <div className="rst-tools">

        <Button
          variant="ghost"

          aria-label={"Sửa " + date}

          onClick={() => {
            open({
              kind: "edit",
              day,
            });
          }}
        >
          Sửa
        </Button>


        <Button
          variant="ghost"
          className="rst-delete"

          aria-label={"Xóa " + date}

          onClick={() => {
            open({
              kind: "delete",
              day,
            });
          }}
        >
          Xóa
        </Button>

      </div>
    );
  }


  // ====================================================
  // CẤU HÌNH DATATABLE
  // ====================================================

  const columns: DataTableColumn<ClosedDay>[] = [
    {
      id: "closedDate",
      header: "Ngày nghỉ",
      width: 240,

      render: day => (
        <DateLabel
          date={day.closedDate}
        />
      ),
    },

    {
      id: "reason",
      header: "Lý do",
      width: 340,

      render: day => (
        <span className="rst-reason">
          {day.reason || "—"}
        </span>
      ),
    },

    {
      id: "actions",
      header: "Thao tác",
      width: 180,
      align: "right",

      render: actions,
    },
  ];


  // ====================================================
  // GIAO DIỆN
  // ====================================================

  return (
    <RestaurantSection
      tabs={children}
      notice={notice}
      retry={retry}
      error={error}

      action={
        value?.length
          ? addButton
          : null
      }
    >
      {value && (
        <>
          {value.length ? (
            <>
              <section className="rst-card rst-holidays">

                <h2>Ngày nghỉ sắp tới</h2>

                <p className="rst-sub">
                  Nhà hàng không nhận đặt bàn trong
                  những ngày này, kể cả khi lịch tuần
                  đang mở cửa.
                </p>


                {/* GIAO DIỆN DESKTOP */}
                <div className="rst-grid-table">

                  <DataTable
                    columns={columns}
                    data={value}

                    getRowKey={day => day.id}

                    caption="Ngày nghỉ đặc biệt"

                    showFooter={false}
                  />

                </div>


                {/* GIAO DIỆN MOBILE */}
                <div className="rst-cards">

                  {value.map(day => (
                    <article
                      key={day.id}
                      className="rst-card"
                    >
                      <DateLabel
                        date={day.closedDate}
                      />

                      <span className="rst-reason">
                        {day.reason || "—"}
                      </span>

                      {actions(day)}
                    </article>
                  ))}

                </div>

              </section>


              {/* THÔNG BÁO NGHIỆP VỤ */}
              <FeedbackAlert
                variant="info"

                title="Đơn đã đặt vẫn được giữ"

                message={
                  "Nếu có đơn trùng ngày nghỉ, nhân viên cần liên hệ khách để đổi lịch hoặc hủy theo yêu cầu."
                }
              />
            </>
          ) : (
            // TRẠNG THÁI DANH SÁCH TRỐNG
            <section className="rst-card rst-empty">

              <span className="rst-circle">
                <CalendarDays size={28} />
              </span>

              <h2>Chưa có ngày nghỉ</h2>

              <p>
                Nhà hàng đang áp dụng lịch
                mở cửa hằng tuần.
              </p>

              {addButton}

            </section>
          )}


          {/* MODAL THÊM, SỬA, XÓA */}
          {dialog && (
            <HolidayDialog
              dialog={dialog}

              days={value}

              close={() => {
                setDialog(undefined);
              }}

              reload={() => {
                setDialog(undefined);
                retry();
              }}

              complete={(updated, next) => {
                setValue(updated);

                setDialog(undefined);

                setNotice(next);
              }}
            />
          )}

        </>
      )}
    </RestaurantSection>
  );
}


// ======================================================
// PROPS MODAL NGÀY NGHỈ
// ======================================================

interface HolidayDialogProps {
  dialog: Dialog;

  days: ClosedDay[];

  close: () => void;

  reload: () => void;

  complete: (
    days: ClosedDay[],
    notice: Notice,
  ) => void;
}


// ======================================================
// COMPONENT MODAL THÊM, SỬA VÀ XÓA NGÀY NGHỈ
// ======================================================

function HolidayDialog({
  dialog,
  days,
  close,
  reload,
  complete,
}: HolidayDialogProps) {
  const day =
    dialog.kind === "add"
      ? undefined
      : dialog.day;


  // ====================================================
  // STATE
  // ====================================================

  const [date, setDate] = useState(
    day?.closedDate ?? "",
  );

  const [reason, setReason] = useState(
    day?.reason ?? "",
  );

  const [dateError, setDateError] = useState("");

  const [stale, setStale] = useState(false);

  const {
    save,
    busy,
    error,
    setError,
  } = useSave();


  // ====================================================
  // VALIDATION
  // ====================================================

  const today = vietnamToday();

  // Khi chỉnh sửa cần loại trừ chính bản ghi đang sửa.
  const duplicate = days.some(
    other =>
      other.id !== day?.id &&
      other.closedDate === date,
  );

  const issue =
    dateError ||
    (
      duplicate
        ? "Ngày này đã có trong lịch nghỉ."
        : date && date < today
          ? "Ngày nghỉ phải từ hôm nay trở đi."
          : ""
    );


  // ====================================================
  // XỬ LÝ LỖI TỪ BACKEND
  // ====================================================

  function handleError(err: unknown) {
    const response = getApiError(err);

    // Bản ghi đã bị xóa bởi quản trị viên khác.
    if (response.status === 404) {
      setStale(true);

      return true;
    }

    // Lỗi ngày trùng hoặc ngày không hợp lệ.
    if (
      response.code === "SPECIAL_CLOSED_DAY_EXISTS" ||
      response.code === "INVALID_CLOSED_DATE"
    ) {
      setDateError(
        response.message ||
        "Kiểm tra lại ngày nghỉ.",
      );

      return true;
    }

    return false;
  }


  // ====================================================
  // XỬ LÝ THÊM VÀ SỬA
  // ====================================================

  async function submit() {
    if (!date || issue) return;

    await save(
      async () => {
        const body = {
          closedDate: date,
          reason: reason.trim(),
        };

        const result = day
          ? await restaurantApi.editHoliday(
              day.id,
              {
                // Chỉ gửi ngày nếu đã thay đổi.
                ...(day.closedDate !== date
                  ? { closedDate: date }
                  : {}),

                // Chuỗi rỗng sẽ xóa lý do cũ.
                ...((day.reason ?? "") !== body.reason
                  ? { reason: body.reason }
                  : {}),
              },
            )
          : await restaurantApi.addHoliday(body);


        // Cập nhật danh sách và sắp xếp ngày tăng dần.
        const updated = [
          ...days.filter(
            x => x.id !== result.id,
          ),
          result,
        ].sort((a, b) =>
          a.closedDate.localeCompare(
            b.closedDate,
          ),
        );


        // Trả kết quả về component cha.
        complete(updated, {
          title: day
            ? "Đã cập nhật ngày nghỉ"
            : "Đã thêm ngày nghỉ",

          message:
            "Nhà hàng không nhận đặt bàn ngày " +
            dateText(result.closedDate) +
            ".",

          ids: result.impactedReservationIds,
        });
      },

      handleError,
    );
  }


  // ====================================================
  // MODAL DỮ LIỆU KHÔNG CÒN TỒN TẠI
  // ====================================================

  if (stale) {
    return (
      <AppFeedbackModal
        open

        title="Ngày nghỉ không còn tồn tại"

        severity="warning"

        description={
          "Tải lại danh sách để xem lịch mới nhất."
        }

        primaryButtonLabel="Tải lại"

        onPrimaryAction={reload}

        showSecondaryButton={false}

        onClose={reload}
      />
    );
  }


  // ====================================================
  // MODAL XÁC NHẬN XÓA
  // ====================================================

  if (dialog.kind === "delete") {
    const target = dialog.day;

    return (
      <AppFeedbackModal
        open

        title="Xóa ngày nghỉ?"

        severity="destructive"

        description={
          "Ngày " +
          dateText(target.closedDate) +
          " sẽ áp dụng lại lịch " +
          weekday(target.closedDate).toLowerCase() +
          " hằng tuần."
        }

        onClose={close}

        loading={busy}

        primaryButtonLabel="Xóa ngày nghỉ"

        secondaryButtonLabel="Quay lại"

        onPrimaryAction={() => {
          void save(
            async () => {
              await restaurantApi.deleteHoliday(
                target.id,
              );

              // Loại bỏ ngày vừa xóa khỏi danh sách.
              complete(
                days.filter(
                  x => x.id !== target.id,
                ),
                {
                  title: "Đã xóa ngày nghỉ",

                  message:
                    "Ngày " +
                    dateText(target.closedDate) +
                    " áp dụng lại lịch tuần.",
                },
              );
            },

            handleError,
          );
        }}
      >
        {error && (
          <p
            role="alert"
            className="rst-error"
          >
            {error}
          </p>
        )}
      </AppFeedbackModal>
    );
  }


  // ====================================================
  // KIỂM TRA FORM ĐÃ THAY ĐỔI CHƯA
  // ====================================================

  const unchanged =
    day &&
    day.closedDate === date &&
    (day.reason ?? "") === reason.trim();


  // ====================================================
  // MODAL THÊM VÀ CHỈNH SỬA
  // ====================================================

  return (
    <AppFeedbackModal
      open

      className="rst-dialog"

      title={
        day
          ? "Sửa ngày nghỉ"
          : "Thêm ngày nghỉ"
      }

      showCloseButton={false}

      onClose={close}

      loading={busy}

      onPrimaryAction={() => void submit()}

      primaryDisabled={
        !date ||
        Boolean(issue) ||
        unchanged
      }

      primaryButtonLabel={
        day
          ? "Lưu thay đổi"
          : "Thêm ngày nghỉ"
      }

      showSecondaryButton

      secondaryButtonLabel="Hủy"
    >
      <div className="rst-stack">

        <p>
          Nhà hàng sẽ ngừng nhận đặt bàn
          cả ngày đã chọn.
        </p>


        {/* CHỌN NGÀY NGHỈ */}
        <div>
          <DateInput
            id="rst-date"

            label="Ngày nghỉ *"

            required

            disabled={busy}

            min={today}

            value={date}

            error={issue}

            onChange={value => {
              setDate(value);

              setDateError("");

              setError("");
            }}
          />


          {/* HIỂN THỊ THỨ TRONG TUẦN */}
          {date && !issue && (
            <p className="rst-weekday">
              {weekday(date)}
            </p>
          )}

        </div>


        {/* LÝ DO NGHỈ */}
        <FormField
          label="Lý do"

          htmlFor="rst-reason"

          supportingText={
            "Tối đa 255 ký tự. Lý do có thể hiển thị cho khách."
          }
        >
          <Textarea
            id="rst-reason"

            placeholder="Ví dụ: Bảo trì hệ thống bếp"

            value={reason}

            maxLength={255}

            disabled={busy}

            onChange={e => {
              setReason(e.target.value);
            }}
          />
        </FormField>


        {/* LỖI API */}
        {error && (
          <p
            className="rst-error"
            role="alert"
          >
            {error}
          </p>
        )}

      </div>
    </AppFeedbackModal>
  );
}