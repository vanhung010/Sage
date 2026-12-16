import {
  keys,
  type Field,
  type Group,
  type Patch,
  type Settings,
} from "../../../api/admin-settings.api";

/**
 * Tên đầy đủ, tên mobile và mô tả từng tab.
 */
export const tabs = {
  booking: [
    "Quy tắc đặt bàn",
    "Đặt bàn",
    "Giới hạn số khách và thời gian đặt trước khi khách tự đặt bàn.",
  ],

  duration: [
    "Thời lượng & dọn bàn",
    "Thời lượng",
    "Quy định thời gian dùng bàn và khoảng nghỉ giữa hai lượt khách.",
  ],

  changes: [
    "Đổi, hủy & đến trễ",
    "Đổi & hủy",
    "Đặt hạn xử lý đơn và thời gian giữ bàn cho khách đến muộn.",
  ],
};

/**
 * Metadata của một dòng cấu hình.
 */
type Rule = [
  label: string,
  unit: string,
  hint: string,
  locked?: boolean,
];

export const rules: Record<Field, Rule> = {
  // ========================================
  // QUY TẮC ĐẶT BÀN
  // ========================================

  maxPartySize: [
    "Số khách tối đa mỗi đơn",
    "khách",
    "Từ 1 đến 12 khách cho một lần đặt.",
  ],

  autoConfirmThreshold: [
    "Tự xác nhận tối đa",
    "khách",
    "Chỉ tự xác nhận khi còn bàn phù hợp.",
  ],

  largeGroupThreshold: [
    "Cần nhân viên duyệt từ",
    "khách",
    "Tự tính theo ngưỡng xác nhận ở trên.",
    true,
  ],

  minAdvanceHours: [
    "Đặt trước tối thiểu",
    "giờ",
    "Áp dụng cho nhóm tự xác nhận.",
  ],

  minAdvanceHoursLargeGroup: [
    "Đặt trước cho nhóm đông",
    "giờ",
    "Cần đủ thời gian để nhân viên duyệt.",
  ],

  maxAdvanceDays: [
    "Được đặt trước tối đa",
    "ngày",
    "Tính từ hôm nay theo giờ Việt Nam.",
  ],

  maxActiveReservationsPerCustomer: [
    "Số đơn đang hoạt động",
    "đơn",
    "Mỗi khách tính cả đơn chờ duyệt và đã xác nhận.",
  ],

  // ========================================
  // THỜI LƯỢNG VÀ DỌN BÀN
  // ========================================

  minDurationMinutes: [
    "Thời lượng tối thiểu",
    "phút",
    "Từ 60 phút, theo bội số của 15.",
  ],

  maxDurationMinutes: [
    "Thời lượng tối đa",
    "phút",
    "Tối đa 180 phút, theo bội số của 15.",
  ],

  bufferMinutes: [
    "Thời gian dọn bàn",
    "phút",
    "Khoảng đệm sau khi kết thúc lượt ăn.",
  ],

  timeSlotStepMinutes: [
    "Bước chọn giờ",
    "phút",
    "Mốc bắt đầu cố định theo API hiện tại.",
    true,
  ],

  defaultDurationMinutes: [
    "Thời lượng mặc định",
    "phút",
    "Giá trị khởi tạo, chưa dùng để tính lịch.",
    true,
  ],

  // ========================================
  // ĐỔI, HỦY VÀ ĐẾN TRỄ
  // ========================================

  cancelChangeDeadlineHours: [
    "Hạn hủy hoặc đổi lịch",
    "giờ",
    "Khách cần thao tác trước giờ nhận bàn.",
  ],

  maxRescheduleCount: [
    "Số lần đổi lịch tối đa",
    "lần",
    "Giới hạn trên từng đơn đặt bàn.",
  ],

  pendingAutoCancelHours: [
    "Hạn xử lý đơn chờ duyệt",
    "giờ",
    "Tính lùi từ giờ nhận bàn của khách.",
  ],

  noShowGraceMinutes: [
    "Thời gian chờ khách",
    "phút",
    "Mốc xử lý khi khách chưa đến.",
  ],

  reminderHoursBefore: [
    "Nhắc khách trước giờ đặt",
    "giờ",
    "Giá trị khởi tạo, chưa dùng để gửi nhắc lịch.",
    true,
  ],
};

/**
 * Dữ liệu người dùng đang nhập.
 *
 * Sử dụng string để cho phép input tạm thời
 * rỗng trong quá trình chỉnh sửa.
 */
export type Draft = Partial<
  Record<Field, string>
>;

/**
 * Kiểm tra dữ liệu và tạo request PATCH.
 */
export function evaluate(
  data: Settings,
  group: Group,
  draft: Draft,
) {
  // Dữ liệu gốc.
  const base = {
    ...data.booking,
    ...data.duration,
    ...data.changes,
  };

  // Dữ liệu dùng để hiển thị preview.
  const values = { ...base };

  // Dữ liệu sẽ gửi lên backend.
  const patch: Patch = {};

  // Lỗi của từng trường.
  const errors: Draft = {};

  for (const key of keys[group]) {
    const raw = draft[key];

    // Bỏ qua trường chưa chỉnh sửa hoặc chỉ đọc.
    if (
      raw === undefined ||
      rules[key][3]
    ) {
      continue;
    }

    const n = Number(raw);

    // Chỉ cho phép số nguyên không âm.
    if (
      !/^\d+$/.test(raw) ||
      n > 2147483647
    ) {
      errors[key] =
        n < 0
          ? rules[key][0] + " không được âm."
          : "Nhập số nguyên từ 0 đến 2147483647.";

      continue;
    }

    values[key] = n;

    // Chỉ thêm vào PATCH khi thực sự thay đổi.
    if (n !== base[key]) {
      patch[key] = n;
    }
  }

  const v = values;

  // ========================================
  // VALIDATE QUY TẮC ĐẶT BÀN
  // ========================================

  if (group === "booking") {
    if (
      v.maxPartySize < 1 ||
      v.maxPartySize > 12
    ) {
      errors.maxPartySize =
        "Nhập từ 1 đến 12 khách.";
    }

    if (
      v.autoConfirmThreshold < 1 ||
      v.autoConfirmThreshold > v.maxPartySize
    ) {
      errors.autoConfirmThreshold =
        "Nhập từ 1 đến số khách tối đa mỗi đơn.";
    }

    if (
      v.maxActiveReservationsPerCustomer < 1
    ) {
      errors.maxActiveReservationsPerCustomer =
        "Cần tối thiểu 1 đơn.";
    }

    if (
      v.minAdvanceHoursLargeGroup <
        v.minAdvanceHours ||
      v.minAdvanceHoursLargeGroup <=
        v.pendingAutoCancelHours
    ) {
      errors.minAdvanceHoursLargeGroup =
        "Cần ít nhất " +
        Math.max(
          v.minAdvanceHours,
          v.pendingAutoCancelHours + 1,
        ) +
        " giờ để đủ thời gian duyệt.";
    }

    // Backend tự tính trường này khi lưu.
    // Frontend tính trước để cập nhật giao diện.
    v.largeGroupThreshold =
      v.autoConfirmThreshold + 1;
  }

  // ========================================
  // VALIDATE THỜI LƯỢNG
  // ========================================

  else if (group === "duration") {
    for (const key of [
      "minDurationMinutes",
      "maxDurationMinutes",
    ] as const) {
      if (
        v[key] < 60 ||
        v[key] > 180 ||
        v[key] % 15 !== 0
      ) {
        errors[key] =
          "Nhập 60–180 phút, chia hết cho 15.";
      }
    }

    if (
      v.minDurationMinutes >
      v.maxDurationMinutes
    ) {
      errors.maxDurationMinutes =
        "Thời lượng tối đa phải bằng hoặc lớn hơn tối thiểu.";
    }

    if (v.bufferMinutes > 32767) {
      errors.bufferMinutes =
        "Tối đa 32767 phút.";
    }
  }

  // ========================================
  // VALIDATE ĐỔI, HỦY VÀ ĐẾN TRỄ
  // ========================================

  else {
    if (v.maxRescheduleCount > 32767) {
      errors.maxRescheduleCount =
        "Tối đa 32767 lần.";
    }

    if (
      v.pendingAutoCancelHours >=
      v.minAdvanceHoursLargeGroup
    ) {
      errors.pendingAutoCancelHours =
        "Phải còn ít nhất 1 giờ để duyệt đơn nhóm đông.";
    }
  }

  // ========================================
  // TÓM TẮT CÁC THAY ĐỔI
  // ========================================

  const summary = keys[group]
    .filter(k => patch[k] !== undefined)
    .map(k =>
      rules[k][0] +
      ": " +
      base[k] +
      " → " +
      values[k] +
      " " +
      rules[k][1],
    );

  if (
    patch.autoConfirmThreshold !== undefined
  ) {
    summary.push(
      "Cần duyệt từ " +
      values.largeGroupThreshold +
      " khách.",
    );
  }

  return {
    values,
    patch,
    errors,
    summary,
  };
}