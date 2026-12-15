import {
  useEffect,
  useState,
} from "react";

import {
  accountsApi,
  type Account,
} from "../../../api/admin-accounts.api";

import type {
  AccountRole,
} from "../../../types/auth";

import {
  Button,
} from "../../../components/ui/Button";

import {
  FeedbackAlert,
} from "../../../components/ui/FeedbackAlert";

import {
  AccountDialog,
  AccountFeedback,
} from "./AccountDialog";

import {
  AccountIdentity,
  AccountStatus,
} from "./AccountInfo";

import {
  describe,
  formatPhone,
  labels,
  messageOf,
  roles,
  type Notice,
} from "./account";

type Props = {
  id: number;
  own: boolean;
  close: () => void;
  done: (notice: Notice) => void;
};

// Các màn hình bên trong modal.
type Step =
  | "detail"
  | "role"
  | "confirmRole"
  | "confirmLock";

// Định dạng ngày tạo tài khoản.
const date = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

export function AccountDetailDialog({
  id,
  own,
  close,
  done,
}: Props) {
  const [account, setAccount] =
    useState<Account>();

  const [role, setRole] =
    useState<AccountRole>("CUSTOMER");

  const [step, setStep] =
    useState<Step>("detail");

  const [retry, setRetry] =
    useState(0);

  const [error, setError] =
    useState("");

  const [busy, setBusy] =
    useState(false);

  // Gọi API chi tiết khi mở modal.
  useEffect(() => {
    const controller = new AbortController();

    accountsApi
      .detail(id, controller.signal)

      .then((data) => {
        if (controller.signal.aborted) {
          return;
        }

        setAccount(data);

        // Mặc định chọn vai trò hiện tại.
        setRole(data.role);
      })

      .catch((error) => {
        if (!controller.signal.aborted) {
          setError(messageOf(error));
        }
      });

    return () => controller.abort();
  }, [id, retry]);

  // Tải lại dữ liệu sau khi gặp lỗi.
  function reload() {
    setAccount(undefined);

    setStep("detail");

    setError("");

    setRetry((value) => value + 1);
  }

  // Trạng thái lỗi.
  if (error) {
    return (
      <AccountFeedback
        open
        severity="error"

        title={
          account
            ? "Không thể cập nhật tài khoản"
            : "Không thể tải tài khoản"
        }

        description={error}

        onClose={close}

        primaryButtonLabel="Tải lại"

        onPrimaryAction={reload}
      />
    );
  }

  // Trạng thái đang tải.
  if (!account) {
    return (
      <AccountDialog
        title="Chi tiết tài khoản"
        onClose={close}
      >
        <p role="status">
          Đang tải thông tin…
        </p>

        <Button
          variant="outline"
          onClick={close}
        >
          Đóng
        </Button>
      </AccountDialog>
    );
  }

  const a = account;

  // Tên hành động phụ thuộc trạng thái hiện tại.
  const lock = a.locked
    ? "Mở khóa"
    : "Khóa tài khoản";

  const changing = step === "confirmRole";

  // Gửi API sau khi người dùng xác nhận.
  async function save() {
    if (
      own ||
      busy ||
      (changing && a.role === role)
    ) {
      return;
    }

    setBusy(true);

    try {
      const updated = changing
        ? await accountsApi.changeRole(
            id,
            role,
          )
        : await accountsApi.setLocked(
            id,
            !a.locked,
          );

      if (changing) {
        done({
          title: "Đã đổi vai trò",

          message:
            updated.fullName +
            " có vai trò mới là " +
            labels[updated.role] +
            ". Người dùng cần đăng nhập lại.",
        });

      } else {
        done({
          title: updated.locked
            ? "Đã khóa tài khoản"
            : "Đã mở khóa tài khoản",

          message:
            updated.fullName +
            (
              updated.locked
                ? " không còn quyền truy cập Sage."
                : " có thể đăng nhập lại."
            ),
        });
      }

    } catch (error) {
      setError(messageOf(error));

    } finally {
      setBusy(false);
    }
  }

  // ============================
  // XÁC NHẬN ĐỔI VAI TRÒ / KHÓA
  // ============================

  if (
    changing ||
    step === "confirmLock"
  ) {
    const destructive = changing
      ? roles.indexOf(role) <
        roles.indexOf(a.role)
      : !a.locked;

    return (
      <AccountFeedback
        open

        severity={
          destructive
            ? "destructive"
            : "confirm"
        }

        loading={busy}

        title={
          changing
            ? `Chuyển sang ${labels[role]}?`
            : a.locked
              ? `Mở khóa tài khoản của ${a.fullName}?`
              : `Khóa tài khoản của ${a.fullName}?`
        }

        description={
          changing
            ? `${a.fullName} sẽ chuyển từ ${
                labels[a.role]
              } sang ${labels[role]}. ${
                describe[role]
              } Người dùng cần đăng nhập lại.`

            : a.locked
              ? `Người dùng có thể đăng nhập lại với vai trò ${
                  labels[a.role]
                }.`

              : "Người dùng sẽ không thể đăng nhập hoặc tiếp tục sử dụng tài khoản cho đến khi bạn mở khóa."
        }

        primaryButtonLabel={
          changing
            ? "Đổi vai trò"
            : lock
        }

        onClose={() => {
          setStep(
            changing
              ? "role"
              : "detail"
          );
        }}

        onPrimaryAction={save}
      />
    );
  }

  // ============================
  // MÀN HÌNH ĐỔI VAI TRÒ
  // ============================

  if (step === "role") {
    return (
      <AccountDialog
        key="roles"
        title="Đổi vai trò"
        variant="acc-role"

        onClose={() => {
          setStep("detail");
        }}
      >
        <AccountIdentity account={a} />

        <p>
          Vai trò hiện tại · {labels[a.role]}
        </p>

        <div
          className="acc-choices"
          role="radiogroup"
          aria-label="Vai trò mới"
        >
          {roles.map((r) => (
            <label key={r}>
              <span>
                <input
                  name="next-role"
                  type="radio"

                  checked={role === r}

                  onChange={() => {
                    setRole(r);
                  }}
                />

                {labels[r]}
              </span>

              <span>
                {describe[r]}
              </span>
            </label>
          ))}
        </div>

        <p>
          Sau khi đổi vai trò, người dùng
          cần đăng nhập lại.
        </p>

        <div className="acc-actions">
          <Button
            variant="outline"

            onClick={() => {
              setStep("detail");
            }}
          >
            Quay lại
          </Button>

          <Button
            disabled={role === a.role}

            onClick={() => {
              setStep("confirmRole");
            }}
          >
            Tiếp tục
          </Button>
        </div>
      </AccountDialog>
    );
  }

  // ============================
  // MÀN HÌNH CHI TIẾT
  // ============================

  return (
    <AccountDialog
      title={
        own
          ? "Tài khoản của bạn"
          : "Chi tiết tài khoản"
      }

      variant="acc-detail"

      onClose={close}
    >
      <AccountIdentity account={a} />

      <dl>
        <div>
          <dt>Số điện thoại</dt>

          <dd>
            {formatPhone(a.phone)}
          </dd>
        </div>

        <div>
          <dt>Ngày tạo</dt>

          <dd>
            {a.createdAt
              ? date.format(
                  new Date(a.createdAt)
                )
              : "—"}
          </dd>
        </div>

        <div>
          <dt>Vai trò</dt>

          <dd>
            {labels[a.role]}
          </dd>
        </div>

        <div>
          <dt>Trạng thái</dt>

          <dd>
            <AccountStatus
              locked={a.locked}
            />
          </dd>
        </div>
      </dl>

      {/* Tài khoản đang đăng nhập */}
      {own && (
        <FeedbackAlert
          variant="info"

          title="Bạn đang dùng tài khoản này"

          message={
            "Bạn không thể tự khóa tài khoản " +
            "hoặc hạ quyền quản trị của mình."
          }
        />
      )}

      <div className="acc-actions">
        {/* Khóa hoặc mở khóa */}
        {!own && (
          <Button
            className="acc-lock"

            variant={
              a.locked
                ? "outline"
                : "destructive"
            }

            onClick={() => {
              setStep("confirmLock");
            }}
          >
            {lock}
          </Button>
        )}

        <Button
          variant="outline"
          onClick={close}
        >
          Đóng
        </Button>

        {/* Thay đổi vai trò */}
        {!own && (
          <Button
            onClick={() => {
              setStep("role");
            }}
          >
            Đổi vai trò
          </Button>
        )}
      </div>
    </AccountDialog>
  );
}