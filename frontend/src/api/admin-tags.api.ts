import { apiClient } from "./client";
import { adminDishesApi } from "./admin-dishes.api";
import type { Tag } from "../types/menu";

const url = "/api/admin/menu/tags";

export const adminTagsApi = {
  // Tái sử dụng API lấy danh sách nhãn đã có.
  list: adminDishesApi.tags,

  // Thêm nhãn.
  async create(name: string) {
    return (
      await apiClient.post<Tag>(url, { name })
    ).data;
  },

  // Đổi tên nhãn.
  async rename(id: number, name: string) {
    return (
      await apiClient.patch<Tag>(
        `${url}/${id}`,
        { name },
      )
    ).data;
  },

  // Xóa nhãn.
  async remove(id: number) {
    await apiClient.delete<void>(`${url}/${id}`);
  },
};