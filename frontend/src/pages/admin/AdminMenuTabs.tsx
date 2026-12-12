import { NavLink } from "react-router-dom";

import "./Dishes/AdminDishesPage.css";

export function AdminMenuTabs() {
  return (
    <nav
      className="admin-dishes__tabs"
      aria-label="Quản lý thực đơn"
    >
      <NavLink to="/admin/menu" end>
        Món ăn
      </NavLink>

      <NavLink to="/admin/menu/categories">
        Danh mục
      </NavLink>

    
      <NavLink to="/admin/menu/tags">
        Nhãn món
      </NavLink>
    </nav>
  );
}