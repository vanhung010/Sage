import { Link } from "react-router-dom";

import type {
  Field,
  Group,
} from "../../../api/admin-settings.api";

/**
 * Chuyển tổng số phút thành HH:mm.
 * Hỗ trợ trường hợp lùi hoặc sang ngày khác.
 */
function clock(minutes: number) {
  const day = Math.floor(minutes / 1440);

  const t = minutes - day * 1440;

  const two = (n: number) =>
    String(n).padStart(2, "0");

  return (
    two(Math.floor(t / 60)) +
    ":" +
    two(t % 60) +
    (
      day
        ? " (" +
          (day > 0 ? "+" : "") +
          day +
          " ngày)"
        : ""
    )
  );
}

type Props = {
  group: Group;

  values: Record<Field, number>;

  editing: boolean;

  invalid: boolean;
};

export function SettingsPreview({
  group,
  values: v,
  editing,
  invalid,
}: Props) {
  let title: string;

  let subtitle: string;

  let note: string;

  let rows: string[][];

  // Ví dụ đặt bàn lúc 19:00.
  const at = 19 * 60;

  // ========================================
  // QUY TẮC ĐẶT BÀN
  // ========================================

  if (group === "booking") {
    const large =
      5 >= v.largeGroupThreshold;

    const lead = large
      ? v.minAdvanceHoursLargeGroup
      : v.minAdvanceHours;

    title = "Nhóm 5 khách";

    subtitle = "Đặt bàn lúc 19:00";

    rows =
      v.maxPartySize < 5
        ? [
            [
              "Vượt giới hạn",
              "Liên hệ nhà hàng",
            ],
          ]
        : [
            [
              "Chậm nhất",
              clock(at - lead * 60),
            ],
            [
              "Khi còn bàn",
              large
                ? "Chờ duyệt"
                : "Tự xác nhận",
            ],
          ];

    note =
      "Nhân viên đặt hộ tại quầy có thể nhận khách ngay, không cần chờ đủ thời gian đặt trước.";
  }

  // ========================================
  // THỜI LƯỢNG VÀ DỌN BÀN
  // ========================================

  else if (group === "duration") {
    // Chọn thời lượng ví dụ nằm trong giới hạn.
    const duration = Math.max(
      v.minDurationMinutes,
      Math.min(90, v.maxDurationMinutes),
    );

    const end = 18 * 60 + duration;

    title = "Lượt bàn kế tiếp";

    subtitle =
      "Khách dùng bàn trong " +
      duration +
      " phút";

    rows = [
      [
        "Nhận bàn",
        "18:00",
      ],
      [
        "Kết thúc",
        clock(end),
      ],
      [
        "Sẵn sàng từ",
        clock(end + v.bufferMinutes),
      ],
    ];

    note =
      "Đơn đã đặt giữ khoảng đệm cũ. Khi tạo đơn hoặc đổi lịch, hệ thống lưu khoảng đệm tại thời điểm đó.";
  }

  // ========================================
  // ĐỔI, HỦY VÀ ĐẾN TRỄ
  // ========================================

  else {
    title = "Khách đến trễ";

    subtitle = "Giờ nhận bàn là 19:00";

    rows = [
      [
        "Hạn duyệt",
        clock(
          at - v.pendingAutoCancelHours * 60,
        ),
      ],
      [
        "Hạn đổi, hủy",
        clock(
          at - v.cancelChangeDeadlineHours * 60,
        ),
      ],
      [
        "Mốc xử lý khách vắng",
        clock(at + v.noShowGraceMinutes),
      ],
    ];

    note =
      "Kiểm tra trạng thái đơn trước khi sắp xếp bàn cho khách khác.";
  }

  return (
    <>
      <section
        className="rst-card cfg-preview"
        aria-live="polite"
      >
        <strong>
          {editing
            ? "XEM TRƯỚC THAY ĐỔI"
            : "VÍ DỤ ÁP DỤNG"}
        </strong>

        <div>
          <h2>{title}</h2>

          <p>{subtitle}</p>
        </div>

        {invalid ? (
          <p>
            Kiểm tra các ô báo lỗi để xem kết quả.
          </p>
        ) : (
          <dl>
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>

                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}

        <p>{note}</p>
      </section>

      {/* Liên kết sang quản lý nhà hàng */}
      {!editing && (
        <section className="rst-card cfg-hours">
          <strong>
            Giờ mở cửa và ngày nghỉ
          </strong>

          <p>
            Quản lý lịch hoạt động tại mục Nhà hàng.
          </p>

          <Link
            className="sage-button sage-button--outline sage-button--md"
            to="/admin/restaurant?tab=hours"
          >
            Xem lịch mở cửa
          </Link>
        </section>
      )}
    </>
  );
}