import { apiClient } from "./client";

import type { Area } from "./admin-tables.api";

// Dữ liệu dùng để tạo hoặc chỉnh sửa khu vực.
export type AreaInput = {
  name: string;
  description: string;
};

const url = "/api/admin/areas";

export const areasApi = {
  // Thêm khu vực.
  async create(data: AreaInput) {
    const response = await apiClient.post<Area>(
      url,
      data,
    );

    return response.data;
  },

  // Chỉnh sửa khu vực.
  async update(
    id: number,
    data: Partial<AreaInput>,
  ) {
    const response = await apiClient.patch<Area>(
      `${url}/${id}`,
      data,
    );

    return response.data;
  },

  // Kích hoạt lại hoặc ngừng sử dụng.
  async setActive(
    id: number,
    active: boolean,
  ) {
    const action = active
      ? "activate"
      : "deactivate";

    const response = await apiClient.patch<Area>(
      `${url}/${id}/${action}`,
    );

    return response.data;
  },
};