import { apiClient } from "./client";

// Thông tin khu vực.
export type Area = {
  id: number;
  name: string;
  active: boolean;
  description?: string | null;
};

// Dữ liệu bàn trả về từ backend.
export type AdminTable = {
  id: number;
  code: string;

  area: Pick<Area, "id" | "name">;

  minCapacity: number;
  maxCapacity: number;

  active: boolean;
};

// Dữ liệu dùng khi tạo hoặc cập nhật bàn.
export type TableInput = Pick<
  AdminTable,
  "code" | "minCapacity" | "maxCapacity"
> & {
  areaId: number;
};

// Các tham số lọc.
export type TableFilters = {
  code?: string;
  areaId?: number;
  active?: boolean;
  partySize?: number;
};

const url = "/api/admin/tables";

export const tablesApi = {
  // Lấy danh sách bàn.
  async list(
    params: TableFilters,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.get<AdminTable[]>(
      url,
      {
        params,
        signal,
      },
    );

    return response.data;
  },

  // Lấy chi tiết bàn.
  async detail(
    id: number,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.get<AdminTable>(
      `${url}/${id}`,
      { signal },
    );

    return response.data;
  },

  // Lấy danh sách khu vực.
  async areas(signal?: AbortSignal) {
    const response = await apiClient.get<Area[]>(
      "/api/admin/areas",
      { signal },
    );

    return response.data;
  },

  // Thêm bàn.
  async create(data: TableInput) {
    const response = await apiClient.post<AdminTable>(
      url,
      data,
    );

    return response.data;
  },

  // Chỉnh sửa bàn.
  async update(
    id: number,
    data: Partial<TableInput>,
  ) {
    const response = await apiClient.patch<AdminTable>(
      `${url}/${id}`,
      data,
    );

    return response.data;
  },

  // Tạm ngưng hoặc kích hoạt lại bàn.
  async setActive(
    id: number,
    active: boolean,
  ) {
    const action = active
      ? "activate"
      : "deactivate";

    const response = await apiClient.patch<AdminTable>(
      `${url}/${id}/${action}`,
    );

    return response.data;
  },
};