import { apiClient } from "./client";

import type { PageResponse } from "../types/api";

import type {AccountRole, CurrentUserResponse, RegisterRequest,} from "../types/auth";

export type Account = CurrentUserResponse & {
  locked: boolean;
  createdAt: string;
};

export type CreateAccount = RegisterRequest & {
  role: AccountRole;
};

export type AccountQuery = {
  search?: string;
  role?: AccountRole;
  locked?: boolean;
  page: number;
  size: number;
};

const base = "/api/admin/accounts";

export const accountsApi = {
  // Danh sách, tìm kiếm, lọc, phân trang.
  async list(
    params: AccountQuery,
    signal?: AbortSignal,
  ) {
    const response =
      await apiClient.get<PageResponse<Account>>(
        base,
        {
          params,
          signal,
        },
      );

    return response.data;
  },

  // Chi tiết tài khoản.
  async detail(
    id: number,
    signal?: AbortSignal,
  ) {
    const response =
      await apiClient.get<Account>(
        `${base}/${id}`,
        { signal },
      );

    return response.data;
  },

  // Tạo tài khoản.
  async create(body: CreateAccount) {
    const response =
      await apiClient.post<
        Omit<Account, "createdAt">
      >(base, body);

    return response.data;
  },

  // Thay đổi vai trò.
  async changeRole(
    id: number,
    role: AccountRole,
  ) {
    const response =
      await apiClient.patch<Account>(
        `${base}/${id}/role`,
        { role },
      );

    return response.data;
  },

  // Khóa hoặc mở khóa.
  async setLocked(
    id: number,
    locked: boolean,
  ) {
    const response =
      await apiClient.patch<Account>(
        `${base}/${id}/lock`,
        { locked },
      );

    return response.data;
  },
};