import {
  Navigate,
  type RouteObject,
} from "react-router-dom";

import {
  StaffLayout,
} from "../../components/layout/ManagementLayout";

import {
  AdminDishesPage,
} from "../../pages/admin/Dishes/AdminDishesPage";

import {
  AdminCategoriesPage,
} from "../../pages/admin/Categories/AdminCategoriesPage";

import {
  AdminTagsPage,
} from "../../pages/admin/Tags/AdminTagsPage";

import {
  AdminTablesPage,
} from "../../pages/admin/Tables/AdminTablesPage";

import {AdminAccountsPage,} from "../../pages/admin/Accounts/AdminAccountsPage";

import {
  AdminRestaurantPage,
} from "../../pages/admin/Restaurant/AdminRestaurantPage";

import {
  RoleRoute,
} from "../guards/RoleRoute";

import {
  AdminSettingsPage,
} from "../../pages/admin/Settings/AdminSettingsPage";

export const adminRoutes: RouteObject[] = [
  {
    path: "/admin",

    element: (
      <RoleRoute allowedRoles={["ADMIN"]} />
    ),

    children: [
      {
        element: <StaffLayout ordersEnabled />,

        children: [
          // Trang mặc định.
          {
            index: true,

            element: (
              <Navigate to="menu" replace />
            ),
          },


          // ============================================
          // QUẢN LÝ MÓN ĂN
          // ============================================

          {
            path: "menu",

            element: <AdminDishesPage />,

            handle: {
              breadcrumb: "Thực đơn",
            },
          },


          // ============================================
          // QUẢN LÝ DANH MỤC
          // ============================================

          {
            path: "menu/categories",

            element: <AdminCategoriesPage />,

            handle: {
              breadcrumb: "Thực đơn",
            },
          },


          // ============================================
          // QUẢN LÝ NHÃN MÓN
          // ============================================

          {
            path: "menu/tags",

            element: <AdminTagsPage />,

            handle: {
              breadcrumb: "Thực đơn",
            },
          },


          // ============================================
          // QUẢN LÝ BÀN VÀ KHU VỰC
          // ============================================

          {
            path: "tables",

            handle: {
              breadcrumb: "Bàn và khu vực",
            },

            children: [
              // Danh sách bàn.
              {
                index: true,

                element: <AdminTablesPage />,
              },

              // Danh sách khu vực.
              {
                path: "areas",

                element: (
                  <AdminTablesPage mode="areas" />
                ),
              },

              // Thêm bàn.
              {
                path: "new",

                element: (
                  <AdminTablesPage mode="new" />
                ),
              },

              // Chi tiết bàn.
              {
                path: ":id",

                element: (
                  <AdminTablesPage mode="detail" />
                ),
              },

              // Chỉnh sửa bàn.
              {
                path: ":id/edit",

                element: (
                  <AdminTablesPage mode="edit" />
                ),
              },
            ],
          },


          // ============================================
          // QUẢN LÝ NHÀ HÀNG
          // ============================================

          {
            path: "restaurant",

            element: <AdminRestaurantPage />,

            handle: {
              breadcrumb: "Nhà hàng",
            },
          },


          // ============================================
          // QUẢN LÝ TÀI KHOẢN
          // ============================================

          {
            path: "accounts",

            element: <AdminAccountsPage />,

            handle: {
              breadcrumb: "Tài khoản",
            },
          },
                    // ============================================
          // CẤU HÌNH NGHIỆP VỤ
          // ============================================

          {
            path: "settings",

            element: <AdminSettingsPage />,

            handle: {
              breadcrumb: "Cấu hình",
            },
          },
        ],
      },
    ],
  },
];