import { apiClient } from "./client";
import {
  adminDishesApi,
  type AdminCategory,
} from "./admin-dishes.api";


type CreateCategory = Pick<
  AdminCategory,
  "name" | "displayOrder"
>;

// Khi cập nhật có thể chỉ gửi những trường thay đổi.
type UpdateCategory = Partial<
  Omit<AdminCategory, "id">
>;

const url = "/api/admin/menu/categories";

export const adminCategoriesApi = {
  // Tái sử dụng API lấy danh mục đã có.
  list: adminDishesApi.categories,

  async create(data: CreateCategory) {
    return (
      await apiClient.post<AdminCategory>(url, data)
    ).data;
  },

  async update(id: number, data: UpdateCategory) {
    return (
      await apiClient.patch<AdminCategory>(
        `${url}/${id}`,
        data,
      )
    ).data;
  },
};