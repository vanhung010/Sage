import {
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Menu,
  Plus,
} from "lucide-react";

import {
  accountsApi,
  type Account,
} from "../../../api/admin-accounts.api";

import { getApiError } from "../../../api/error";

import type {
  PageResponse,
} from "../../../types/api";

import { useAuth } from "../../../auth/AuthContext";

import {
  StaffSidebar,
} from "../../../components/layout/ManagementLayout";

import { Button } from "../../../components/ui/Button";

import {
  FeedbackAlert,
} from "../../../components/ui/FeedbackAlert";

import logo from "../../../assets/logo/sage-logo-light.svg";

import { AccountDialog } from "./AccountDialog";

import {
  AccountFilters,
  type Filters,
} from "./AccountFilters";

import { AccountList } from "./AccountList";

import {
  AccountDetailDialog,
} from "./AccountDetailDialog";

import {
  CreateAccountDialog,
} from "./CreateAccountDialog";

import {
  messageOf,
  type Notice,
} from "./account";

import "./AdminAccountsPage.css";

const media = window.matchMedia(
  "(max-width: 767px)",
);

function subscribe(update: () => void) {
  media.addEventListener("change", update);

  return () => {
    media.removeEventListener("change", update);
  };
}

function MobileHeader() {
  const [menu, setMenu] = useState(false);

  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="acc-bar">
      <Link to="/admin">
        <img
          src={logo}
          alt="Sage"
          width="96"
          height="48"
        />
      </Link>

      <button
        className="acc-icon"
        aria-label="Mở menu"
        onClick={() => setMenu(true)}
      >
        <Menu size={24} />
      </button>

      {menu && (
        <AccountDialog
          title="Menu quản trị"
          variant="acc-menu"
          onClose={() => setMenu(false)}
        >
          <div
            onClick={(event) => {
              if (
                (event.target as Element)
                  .closest("a")
              ) {
                setMenu(false);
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

          <Button
            variant="outline"
            onClick={() => setMenu(false)}
          >
            Đóng
          </Button>
        </AccountDialog>
      )}
    </div>
  );
}

export function AdminAccountsPage() {
  const { user } = useAuth();

  const mobile = useSyncExternalStore(
    subscribe,
    () => media.matches,
  );

  const [filters, setFilters] =
    useState<Filters>({});

  const [page, setPage] = useState(0);

  const [version, setVersion] = useState(0);

  const [data, setData] =
    useState<PageResponse<Account>>();

  const [error, setError] = useState("");

  const [denied, setDenied] = useState(false);

  const [modal, setModal] = useState<
    number | "create" | null
  >(null);

  const [notice, setNotice] =
    useState<Notice>();

  // Theo số hàng trong Figma.
  const size = mobile ? 3 : 7;

  useEffect(() => {
    const controller = new AbortController();

    setData(undefined);
    setError("");
    setDenied(false);

    accountsApi
      .list(
        {
          ...filters,
          page,
          size,
        },
        controller.signal,
      )
      .then((result) => {
        if (controller.signal.aborted) return;

        const last = Math.max(
          0,
          result.totalPages - 1,
        );

        // Tránh trang trống sau khi cập nhật
        // tài khoản cuối cùng của bộ lọc.
        if (page > last) {
          setPage(last);
        } else {
          setData(result);
        }
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setDenied(
          getApiError(error).status === 403,
        );

        setError(messageOf(error));
      });

    return () => controller.abort();
  }, [filters, page, size, version]);

  // Xử lý sau khi tạo hoặc cập nhật thành công.
  function done(value: Notice) {
    if (modal === "create") {
      setFilters({});
      setPage(0);
    }

    setModal(null);
    setNotice(value);

    // Gọi lại API danh sách.
    setVersion((v) => v + 1);
  }

  function open(value: number | "create") {
    setNotice(undefined);
    setModal(value);
  }

  if (!user || user.role !== "ADMIN" || denied) {
    return (
      <section role="alert">
        <h1>Bạn không có quyền truy cập</h1>

        <Link to="/">
          Về trang khách hàng
        </Link>
      </section>
    );
  }

  return (
    <section
      className="accounts-page"
      aria-label="Quản lý tài khoản"
    >
      {mobile && <MobileHeader />}

      <header className="acc-heading">
        <div>
          <h1>Quản lý tài khoản</h1>

          {!mobile && (
            <p>
              Tìm người dùng, quản lý vai trò và
              quyền truy cập vào Sage.
            </p>
          )}
        </div>

        <Button
          leadingIcon={<Plus size={20} />}
          onClick={() => open("create")}
        >
          Thêm tài khoản
        </Button>
      </header>

      {notice && (
        <FeedbackAlert
          variant="success"
          {...notice}
        />
      )}

      <AccountFilters
        key={JSON.stringify(filters)}
        mobile={mobile}
        applied={filters}
        apply={(next) => {
          setFilters(next);
          setPage(0);
          setNotice(undefined);
        }}
      />

      <AccountList
        userId={user.id}
        data={data}
        error={error || undefined}
        mobile={mobile}
        open={open}
        go={setPage}
        retry={() => setVersion((v) => v + 1)}
      />

      {modal === "create" && (
        <CreateAccountDialog
          close={() => setModal(null)}
          done={done}
        />
      )}

      {typeof modal === "number" && (
        <AccountDetailDialog
          key={modal}
          id={modal}
          own={modal === user.id}
          close={() => setModal(null)}
          done={done}
        />
      )}
    </section>
  );
}