import { apiClient } from "./client";

export const weekdays = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const;

export type Weekday = typeof weekdays[number];

// Các trường được phép chỉnh sửa.
export interface ProfileForm {
  name: string;
  description: string;
  address: string;
  phone: string;
  contactEmail: string;
}

export interface Schedule {
  dayOfWeek: Weekday;
  openTime: string | null;
  closeTime: string | null;
  closed: boolean;
}

export interface ClosedDay {
  id: number;
  closedDate: string;
  reason: string | null;
}

// Dữ liệu trả về từ GET /api/restaurant.
export type Restaurant = {
  [K in keyof ProfileForm]: string | null;
} & {
  coverImageUrl: string | null;
  today: string;
  todayOpeningHour: Schedule | null;
  nextSpecialClosedDay: Omit<ClosedDay, "id"> | null;
};

// Danh sách đơn đặt bàn bị ảnh hưởng.
interface Impact {
  impactedReservationIds: number[];
}

export interface AdminHour extends Schedule, Impact {
  id: number;
  supportsClosedUpdate?: boolean;
}

type DateForm = {
  closedDate: string;
  reason: string;
};

type TimeForm = {
  openTime: string;
  closeTime: string;
};

const days = "/api/admin/special-closed-days";
const hours = "/api/admin/opening-hours";

export const restaurantApi = {
  // ============================
  // THÔNG TIN NHÀ HÀNG
  // ============================

  async get(signal?: AbortSignal) {
    return (
      await apiClient.get<Restaurant>(
        "/api/restaurant",
        { signal },
      )
    ).data;
  },

  async update(body: Partial<ProfileForm>) {
    return (
      await apiClient.patch<Restaurant>(
        "/api/admin/restaurant",
        body,
      )
    ).data;
  },

  // ============================
  // NGÀY NGHỈ ĐẶC BIỆT
  // ============================

  async holidays(
    signal?: AbortSignal,
    includePast = false,
  ) {
    return (
      await apiClient.get<ClosedDay[]>(days, {
        params: { includePast },
        signal,
      })
    ).data;
  },

  async addHoliday(body: DateForm) {
    return (
      await apiClient.post<ClosedDay & Impact>(
        days,
        body,
      )
    ).data;
  },

  async editHoliday(
    id: number,
    body: Partial<DateForm>,
  ) {
    return (
      await apiClient.patch<ClosedDay & Impact>(
        `${days}/${id}`,
        body,
      )
    ).data;
  },

  async deleteHoliday(id: number) {
    await apiClient.delete<void>(`${days}/${id}`);
  },

  // ============================
  // GIỜ MỞ CỬA
  // ============================

  async hours(signal?: AbortSignal) {
    return (
      await apiClient.get<AdminHour[]>(hours, {
        signal,
      })
    ).data;
  },

  async addHour(
    body: TimeForm & { dayOfWeek: Weekday },
  ) {
    return (
      await apiClient.post<AdminHour>(
        hours,
        body,
      )
    ).data;
  },

  async editHour(
    id: number,
    body: Partial<TimeForm> & {
      closed?: boolean;
    },
  ) {
    return (
      await apiClient.patch<AdminHour>(
        `${hours}/${id}`,
        body,
      )
    ).data;
  },
};