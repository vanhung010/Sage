import type {
  Schedule,
  Weekday,
} from "../../../api/admin-restaurant.api";

import { getApiError } from "../../../api/error";

export const dayNames: Record<Weekday, string> = {
  MONDAY: "Thứ Hai",
  TUESDAY: "Thứ Ba",
  WEDNESDAY: "Thứ Tư",
  THURSDAY: "Thứ Năm",
  FRIDAY: "Thứ Sáu",
  SATURDAY: "Thứ Bảy",
  SUNDAY: "Chủ nhật",
};

export const vnZone = "Asia/Ho_Chi_Minh";

// Lấy ngày hôm nay theo múi giờ nhà hàng.
export const vietnamToday = () =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: vnZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

// 2026-12-25 -> 25/12/2026
export function dateText(iso: string) {
  return iso.split("-").reverse().join("/");
}

// Xác định thứ trong tuần từ ngày ISO.
export function weekday(iso: string) {
  return [
    "Chủ nhật",
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy",
  ][new Date(iso + "T00:00:00Z").getUTCDay()];
}

// Hiển thị lịch hoạt động.
export function scheduleText(
  value?: Schedule | null,
) {
  if (value?.closed) {
    return "Nghỉ cả ngày";
  }

  if (!value?.openTime || !value.closeTime) {
    return "Chưa thiết lập";
  }

  return (
    value.openTime.slice(0, 5) +
    " – " +
    value.closeTime.slice(0, 5)
  );
}

// Chuẩn hóa thông báo lỗi.
export function messageOf(error: unknown) {
  const { status, message } = getApiError(error);

  if (status === 401) {
    return "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.";
  }

  if (status === 403) {
    return "Bạn không có quyền quản lý nhà hàng.";
  }

  return (
    message ||
    "Không thể hoàn tất yêu cầu. Vui lòng thử lại."
  );
}