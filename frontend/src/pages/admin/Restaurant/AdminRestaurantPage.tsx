import { useState } from "react";

import { Link, useNavigate, useSearchParams, } from "react-router-dom";

import { Menu } from "lucide-react";

import { StaffSidebar,} from "../../../components/layout/ManagementLayout";

import { AppFeedbackModal, } from "../../../components/ui/AppFeedbackModal";

import { useAuth } from "../../../auth/AuthContext";

import logo from "../../../assets/logo/sage-logo-light.svg";

import { RestaurantProfile } from "./RestaurantProfile";
import { WeeklyHours } from "./WeeklyHours.tsx";
import { SpecialClosedDays } from "./SpecialClosedDays";

import "./AdminRestaurantPage.css";

const tabs = [
  ["info", "Thông tin chung", "Thông tin"],
  ["hours", "Giờ mở cửa", "Giờ mở cửa"],
  ["holidays", "Ngày nghỉ đặc biệt", "Ngày nghỉ"],
] as const;

export function MobileNavigation() {
  const { logout } = useAuth();

  const navigate = useNavigate();

  const [open, setOpen] = useState(false);

  return (
    <div className="rst-mobile">
      <Link to="/admin">
        <img
          alt="Sage"
          width="96"
          height="48"
          src={logo}
        />
      </Link>

      <button
        type="button"
        aria-label="Mở menu"
        onClick={() => setOpen(true)}
      >
        <Menu size={24} />
      </button>

      {open && (
        <AppFeedbackModal
          className="rst-menu"
          open
          title="Menu quản trị"
          onClose={() => setOpen(false)}
          onPrimaryAction={() => setOpen(false)}
          showSecondaryButton={false}
          showCloseButton={false}
          primaryButtonLabel="Đóng"
        >
          <div
            onClick={event => {
              if ((event.target as Element).closest("a")) {
                setOpen(false);
              }
            }}
          >
            <StaffSidebar
              role="ADMIN"
              ordersEnabled
              onLogout={() => {
                logout();

                void navigate("/login", {
                  replace: true,
                });
              }}
            />
          </div>
        </AppFeedbackModal>
      )}
    </div>
  );
}

export function AdminRestaurantPage() {
  const [params] = useSearchParams();

  const tab = params.get("tab");

  const active =
    tabs.find(([key]) => key === tab)?.[0] ?? "info";

  const Page =
    active === "hours"
      ? WeeklyHours
      : active === "holidays"
        ? SpecialClosedDays
        : RestaurantProfile;

  return (
    <div className="rst-page">
      <MobileNavigation />

      <Page>
        <nav
          aria-label="Quản lý nhà hàng"
          className="rst-tabs"
        >
          {tabs.map(([key, title, short]) => (
            <Link
              key={key}
              to={
                key === "info"
                  ? "/admin/restaurant"
                  : "?tab=" + key
              }
              aria-current={
                active === key ? "page" : undefined
              }
            >
              <span className="rst-wide">
                {title}
              </span>

              <span className="rst-small">
                {short}
              </span>
            </Link>
          ))}
        </nav>
      </Page>
    </div>
  );
}