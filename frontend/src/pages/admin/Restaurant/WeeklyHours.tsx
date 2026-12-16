import {
  useState,
  type ReactNode,
} from "react";

import { Clock } from "lucide-react";

import {
  restaurantApi,
  weekdays,
  type AdminHour,
  type Weekday,
} from "../../../api/admin-restaurant.api";

import { getApiError } from "../../../api/error";

import {
  Button,
} from "../../../components/ui/Button";

import {
  DataTable,
  type DataTableColumn,
} from "../../../components/ui/DataTable";

import {
  Badge,
} from "../../../components/ui/Badge";

import {
  AppFeedbackModal,
} from "../../../components/ui/AppFeedbackModal";

import {
  Input,
} from "../../../components/ui/Input";

import {
  FormField,
} from "../../../components/ui/FormField";

import {
  Switch,
} from "../../../components/ui/Switch/Switch";

import {
  RestaurantSection,
  type Notice,
} from "./RestaurantSection";

import {
  dayNames,
  scheduleText,
} from "./restaurant";

import {
  useRestaurantData,
  useSave,
} from "./useRestaurant";


// ======================================================
// KIỂU DỮ LIỆU
// ======================================================

type Day = {
  key: Weekday;
  hour?: AdminHour;
};


// ======================================================
// HIỂN THỊ Ô GIỜ MỞ CỬA VÀ ĐÓNG CỬA
// ======================================================

function clockCell(
  day: Day,
  key: "openTime" | "closeTime",
) {
  const time = day.hour?.[key];

  // Ngày chưa thiết lập hoặc đang nghỉ.
  if (!time || day.hour?.closed) {
    return "—";
  }

  return (
    <span className="rst-clock">
      <Clock
        size={16}
        aria-hidden
      />

      {time.slice(0, 5)}
    </span>
  );
}


// ======================================================
// COMPONENT DANH SÁCH GIỜ MỞ CỬA
// ======================================================

export function WeeklyHours({
  children,
}: {
  children: ReactNode;
}) {
  // Lấy danh sách giờ mở cửa.
  const {
    value,
    error,
    setValue,
    retry,
  } = useRestaurantData(restaurantApi.hours);

  // Ngày đang được chọn để thêm hoặc chỉnh sửa.
  const [selected, setSelected] = useState<Day>();

  // Thông báo sau khi lưu.
  const [notice, setNotice] = useState<Notice>();


  // ====================================================
  // CHUẨN HÓA DANH SÁCH 7 NGÀY
  // ====================================================

  // Database có thể chưa thiết lập đủ 7 ngày.
  // Luôn hiển thị từ Thứ Hai đến Chủ nhật.
  // Chủ nhật có ID bằng 0.
  const days = weekdays.map(key => ({
    key,

    hour: value?.find(
      h => h.dayOfWeek === key,
    ),
  }));


  // ====================================================
  // NÚT THAO TÁC
  // ====================================================

  function action(day: Day) {
    return (
      <Button
        variant={
          day.hour ? "ghost" : "outline"
        }

        aria-label={
          (day.hour ? "Sửa " : "Thêm ") +
          dayNames[day.key]
        }

        onClick={() => {
          setNotice(undefined);
          setSelected(day);
        }}
      >
        {day.hour ? "Sửa" : "Thêm"}
      </Button>
    );
  }


  // ====================================================
  // CẤU HÌNH DATATABLE
  // ====================================================

  const columns: DataTableColumn<Day>[] = [
    {
      id: "day",
      header: "Ngày trong tuần",
      width: 158,

      render: day => (
        <strong>
          {dayNames[day.key]}
        </strong>
      ),
    },

    {
      id: "open",
      header: "Giờ mở cửa",
      width: 128,

      render: day =>
        clockCell(day, "openTime"),
    },

    {
      id: "close",
      header: "Giờ đóng cửa",
      width: 144,

      render: day =>
        clockCell(day, "closeTime"),
    },

    {
      id: "status",
      header: "Trạng thái",
      width: 160,

      render: day => (
        <Badge
          variant={
            !day.hour
              ? "warning"
              : day.hour.closed
                ? "neutral"
                : "success"
          }
        >
          {!day.hour
            ? "Chưa thiết lập"
            : day.hour.closed
              ? "Nghỉ cả ngày"
              : "Mở cửa"}
        </Badge>
      ),
    },

    {
      id: "action",
      header: "Thao tác",
      width: 114,
      align: "right",

      render: action,
    },
  ];


  // ====================================================
  // GIAO DIỆN
  // ====================================================

  return (
    <RestaurantSection
      tabs={children}
      error={error}
      retry={retry}
      notice={notice}
    >
      {value && (
        <section className="rst-card rst-week">

          <h2>Lịch mở cửa hằng tuần</h2>

          <p className="rst-sub">
            Ngày nghỉ đặc biệt được ưu tiên hơn lịch tuần.
          </p>


          {/* GIAO DIỆN DESKTOP */}
          <div className="rst-grid-table">

            <DataTable
              columns={columns}
              data={days}
              getRowKey={day => day.key}
              caption="Lịch mở cửa hằng tuần"
              showFooter={false}
            />

          </div>


          {/* GIAO DIỆN MOBILE */}
          <div className="rst-cards">
            {days.map(day => (
              <div
                className="rst-between"
                key={day.key}
              >
                <div>
                  <strong>
                    {dayNames[day.key]}
                  </strong>

                  <p>
                    {scheduleText(day.hour)}
                  </p>
                </div>

                {action(day)}
              </div>
            ))}
          </div>


          {/* MODAL THÊM HOẶC SỬA GIỜ */}
          {selected && (
            <HourEditor
              day={selected}

              close={() => {
                setSelected(undefined);
              }}

              reload={() => {
                setSelected(undefined);
                retry();
              }}

              saved={hour => {
                // Thay thế dữ liệu cũ bằng dữ liệu mới.
                setValue([
                  ...value.filter(
                    x => x.id !== hour.id,
                  ),
                  hour,
                ]);

                setNotice({
                  title: selected.hour
                    ? "Đã cập nhật giờ mở cửa"
                    : "Đã thêm giờ mở cửa",

                  message:
                    dayNames[hour.dayOfWeek] +
                    " · " +
                    scheduleText(hour),

                  // Danh sách đơn đặt bàn bị ảnh hưởng.
                  ids: hour.impactedReservationIds,
                });

                setSelected(undefined);
              }}
            />
          )}

        </section>
      )}
    </RestaurantSection>
  );
}


// ======================================================
// COMPONENT MODAL THÊM VÀ SỬA GIỜ MỞ CỬA
// ======================================================

interface HourEditorProps {
  day: Day;

  close: () => void;

  saved: (value: AdminHour) => void;

  reload: () => void;
}

function HourEditor({
  day,
  close,
  saved,
  reload,
}: HourEditorProps) {
  const row = day.hour;


  // ====================================================
  // STATE
  // ====================================================

  const [closed, setClosed] = useState(
    row?.closed ?? false,
  );

  const [start, setStart] = useState(
    row?.openTime?.slice(0, 5) || "10:00",
  );

  const [end, setEnd] = useState(
    row?.closeTime?.slice(0, 5) || "22:00",
  );

  const [conflict, setConflict] = useState(false);

  const {
    busy,
    save,
    error,
  } = useSave();


  // ====================================================
  // VALIDATION
  // ====================================================

  // Giờ đóng cửa phải sau giờ mở cửa.
  const invalid =
    !closed &&
    (!start || !end || start >= end);

  // Kiểm tra backend đã hỗ trợ cập nhật closed chưa.
  const canToggle = Boolean(
    row?.supportsClosedUpdate,
  );


  // ====================================================
  // XỬ LÝ SUBMIT
  // ====================================================

  async function submit() {
    if (invalid) return;

    // Chuyển HH:mm thành HH:mm:ss.
    const times = {
      openTime: start + ":00",
      closeTime: end + ":00",
    };

    await save(
      async () => {
        const result = row
          ? await restaurantApi.editHour(
              row.id,
              {
                ...(!closed ? times : {}),

                ...(canToggle
                  ? { closed }
                  : {}),
              },
            )
          : await restaurantApi.addHour({
              dayOfWeek: day.key,
              ...times,
            });

        saved(result);
      },

      err => {
        const e = getApiError(err);

        // Dữ liệu có thể đã được cập nhật
        // bởi một quản trị viên khác.
        if (
          e.code === "OPENING_HOUR_ALREADY_EXISTS" ||
          e.status === 404
        ) {
          setConflict(true);

          return true;
        }

        return false;
      },
    );
  }


  // ====================================================
  // MODAL XUNG ĐỘT DỮ LIỆU
  // ====================================================

  if (conflict) {
    return (
      <AppFeedbackModal
        open
        title="Lịch mở cửa đã thay đổi"
        description={
          "Tải lại để xem lịch mới nhất trước khi chỉnh sửa."
        }
        severity="warning"
        onPrimaryAction={reload}
        primaryButtonLabel="Tải lại lịch"
        onClose={close}
        showSecondaryButton
      />
    );
  }


  // ====================================================
  // GIAO DIỆN MODAL
  // ====================================================

  return (
    <AppFeedbackModal
      className="rst-dialog"

      open

      title={
        row
          ? "Sửa giờ mở cửa"
          : "Thêm giờ mở cửa"
      }

      onClose={close}

      onPrimaryAction={() => void submit()}

      loading={busy}

      primaryDisabled={
        invalid || (closed && !canToggle)
      }

      primaryButtonLabel={
        closed
          ? "Lưu lịch nghỉ"
          : row
            ? "Lưu thay đổi"
            : "Thêm giờ"
      }

      showSecondaryButton
      secondaryButtonLabel="Hủy"
      showCloseButton={false}
    >
      <div className="rst-stack">

        <p>
          Lịch này áp dụng cho{" "}
          {dayNames[day.key].toLowerCase()}{" "}
          hằng tuần, trừ các ngày nghỉ đặc biệt.
        </p>


        <div className="rst-time-box">

          {/* CÔNG TẮC TRẠNG THÁI */}
          <div
            className="rst-between"

            onChange={event => {
              if (
                event.target instanceof HTMLInputElement
              ) {
                setClosed(!event.target.checked);
              }
            }}
          >
            <strong>
              {dayNames[day.key]}
            </strong>

            <Switch
              name="weeklyOpen"
              defaultChecked={!closed}
              disabled={!canToggle || busy}
              label={
                closed ? "Nghỉ" : "Mở cửa"
              }
            />
          </div>


          {/* THỜI GIAN HOẠT ĐỘNG */}
          {closed ? (
            <p>Đóng cửa cả ngày</p>
          ) : (
            <div className="rst-times">

              <FormField
                htmlFor="rst-start"
                label="Giờ mở cửa"
              >
                <Input
                  type="time"
                  id="rst-start"
                  value={start}
                  disabled={busy}
                  error={invalid}

                  onChange={e => {
                    setStart(e.target.value);
                  }}
                />
              </FormField>

              <FormField
                htmlFor="rst-end"
                label="Giờ đóng cửa"
              >
                <Input
                  type="time"
                  id="rst-end"
                  value={end}
                  disabled={busy}
                  error={invalid}

                  onChange={e => {
                    setEnd(e.target.value);
                  }}
                />
              </FormField>

            </div>
          )}


          {/* LỖI VALIDATION */}
          {invalid && (
            <p
              role="alert"
              className="rst-error"
            >
              Giờ đóng cửa phải sau giờ mở cửa.
            </p>
          )}

        </div>


        {/* BACKEND CHƯA HỖ TRỢ ĐỔI TRẠNG THÁI */}
        {row && !canToggle && (
          <p>
            Phiên bản máy chủ hiện tại chưa hỗ trợ
            đổi trạng thái nghỉ hằng tuần.
          </p>
        )}


        {/* THÔNG BÁO ĐƠN BỊ ẢNH HƯỞNG */}
        {row && (
          <p>
            Nếu có đơn nằm ngoài giờ mới, bạn sẽ
            thấy danh sách sau khi lưu.
          </p>
        )}


        {/* LỖI TỪ BACKEND */}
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