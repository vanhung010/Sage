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

import { RoleRoute } from "../guards/RoleRoute";
import {
  AdminAccountsPage,
} from "../../pages/admin/Accounts/AdminAccountsPage";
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
          {
            index: true,
            element: <Navigate to="menu" replace />,
          },

          // Món ăn
          {
            path: "menu",
            element: <AdminDishesPage />,
            handle: {
              breadcrumb: "Thực đơn",
            },
          },

          // Danh mục
          {
            path: "menu/categories",
            element: <AdminCategoriesPage />,
            handle: {
              breadcrumb: "Thực đơn",
            },
          },

          // Nhãn món
          {
            path: "menu/tags",
            element: <AdminTagsPage />,
            handle: {
              breadcrumb: "Thực đơn",
            },
          },
          // Quản lý bàn và khu vực.
          {
            path: "tables",

            handle: {
              breadcrumb: "Bàn và khu vực",
            },

            children: [
              {
                index: true,

                element: <AdminTablesPage />,
              },

              {
                path: "areas",

                element: (
                  <AdminTablesPage mode="areas" />
                ),
              },

              {
                path: "new",

                element: (
                  <AdminTablesPage mode="new" />
                ),
              },

              {
                path: ":id",

                element: (
                  <AdminTablesPage mode="detail" />
                ),
              },

              {
                path: ":id/edit",

                element: (
                  <AdminTablesPage mode="edit" />
                ),
              },
            ],
          },
          // Quản lý tài khoản
          {
            path: "accounts",

            element: <AdminAccountsPage />,

            handle: {
              breadcrumb: "Tài khoản",
            },
          },
        ],
      },
    ],
  },
];