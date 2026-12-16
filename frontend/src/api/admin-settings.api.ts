import { apiClient } from "./client";

/**
 * Ba nhóm cấu hình nghiệp vụ.
 */
export const groups = [
  "booking",
  "duration",
  "changes",
] as const;

export type Group = typeof groups[number];

/**
 * Danh sách trường thuộc từng nhóm.
 */
export const keys = {
  booking: [
    "maxPartySize",
    "autoConfirmThreshold",
    "largeGroupThreshold",
    "minAdvanceHours",
    "minAdvanceHoursLargeGroup",
    "maxAdvanceDays",
    "maxActiveReservationsPerCustomer",
  ],

  duration: [
    "minDurationMinutes",
    "maxDurationMinutes",
    "bufferMinutes",
    "timeSlotStepMinutes",
    "defaultDurationMinutes",
  ],

  changes: [
    "cancelChangeDeadlineHours",
    "maxRescheduleCount",
    "pendingAutoCancelHours",
    "noShowGraceMinutes",
    "reminderHoursBefore",
  ],
} as const;

/**
 * Tất cả tên trường cấu hình.
 */
export type Field = typeof keys[Group][number];

/**
 * Response từ backend.
 */
export type Settings = {
  [G in Group]: Record<
    typeof keys[G][number],
    number
  >
};

/**
 * PATCH chỉ gửi những trường thay đổi.
 */
export type Patch = Partial<
  Record<Field, number>
>;

const url = "/api/admin/settings";

/**
 * Kiểm tra backend trả đầy đủ cấu hình.
 */
function checked(data: Settings) {
  for (const group of groups) {
    const fields: Patch = data?.[group];

    for (const key of keys[group]) {
      if (!Number.isInteger(fields?.[key])) {
        throw new Error(
          "Thiếu cấu hình hoặc sai kiểu dữ liệu: " + key,
        );
      }
    }
  }

  return data;
}

export const settingsApi = {
  /**
   * Xem toàn bộ cấu hình.
   */
  async get(signal?: AbortSignal) {
    return checked((await apiClient.get<Settings>(url,{ signal },)).data,
    );
  },

  /**
   * Cập nhật một nhóm cấu hình.
   */
  async update(
    group: Group,
    body: Patch,
  ) {
    return checked(
      (
        await apiClient.patch<Settings>(
          url + "/" + group,
          body,
        )
      ).data,
    );
  },
};