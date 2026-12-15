import { getApiError } from "../../../api/error";

import type {
  AccountRole,
} from "../../../types/auth";

export const roles: AccountRole[] = [
  "CUSTOMER",
  "STAFF",
  "ADMIN",
];

export const labels: Record<AccountRole, string> = {
  CUSTOMER: "Khách hàng",
  STAFF: "Nhân viên",
  ADMIN: "Quản trị viên",
};

export const roleOptions = roles.map((value) => ({
  value,
  label: labels[value],
}));

export const describe: Record<AccountRole, string> = {
  CUSTOMER: "Đặt bàn, đặt món và xem đơn của mình.",

  STAFF: "Xử lý đơn đặt bàn và đơn đặt món.",

  ADMIN:
    "Quản lý tài khoản, thực đơn và cấu hình nhà hàng.",
};

export type Notice = {
  title: string;
  message: string;
};

// 0912345678 -> 0912 345 678
export function formatPhone(value: string) {
  return value.replace(
    /^(\d{4})(\d{3})(\d{3})$/,
    "$1 $2 $3",
  );
}

export function messageOf(
  error: unknown,
): string {
  const e = getApiError(error);

  if (e.status === 403) {
    return "Bạn không có quyền quản lý tài khoản.";
  }

  if (e.status === 404) {
    return "Không tìm thấy tài khoản.";
  }

  if (e.code === "RESOURCE_BUSY") {
    return "Dữ liệu đang được cập nhật. Vui lòng tải lại.";
  }

  return (
    e.message ||
    "Không thể xử lý yêu cầu. Vui lòng thử lại."
  );
}