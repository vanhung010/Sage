import { useState } from "react";

import {
  Eye,
  EyeOff,
} from "lucide-react";

import {
  accountsApi,
  type CreateAccount,
} from "../../../api/admin-accounts.api";

import {
  getApiError,
} from "../../../api/error";

import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";

import {
  FormField,
} from "../../../components/ui/FormField";

import {
  AccountDialog,
  AccountFeedback,
} from "./AccountDialog";

import {
  messageOf,
  roleOptions,
  type Notice,
} from "./account";

// Cho phép vai trò rỗng khi chưa chọn.
type Draft = Omit<CreateAccount, "role"> & {
  role: CreateAccount["role"] | "";
};

const empty: Draft = {
  fullName: "",
  email: "",
  phone: "",
  role: "",
  password: "",
};

// Lỗi tương ứng với từng trường dữ liệu.
type Errors = Partial<
  Record<keyof Draft, string>
>;

type Props = {
  close: () => void;
  done: (notice: Notice) => void;
};

// Kiểm tra dữ liệu trước khi gọi API.
function validate(d: Draft) {
  const errors: Errors = {};

  if (!d.fullName.trim()) {
    errors.fullName = "Nhập họ và tên.";
  }

  if (
    !/^[a-z0-9+_.-]+@[a-z0-9.-]+\.[a-z]{2,}$/i
      .test(d.email.trim())
  ) {
    errors.email = "Nhập đúng địa chỉ email.";
  }

  if (!/^0\d{9}$/.test(d.phone.trim())) {
    errors.phone =
      "Nhập 10 chữ số, bắt đầu bằng số 0.";
  }

  if (!d.role) {
    errors.role = "Chọn vai trò.";
  }

  if (
    !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/
      .test(d.password)
  ) {
    errors.password =
      "Ít nhất 8 ký tự, gồm cả chữ và số.";
  }

  return errors;
}

export function CreateAccountDialog({
  close,
  done,
}: Props) {
  const [form, setForm] =
    useState<Draft>(empty);

  const [errors, setErrors] =
    useState<Errors>({});

  const [error, setError] =
    useState("");

  const [busy, setBusy] =
    useState(false);

  const [show, setShow] =
    useState(false);

  const [discard, setDiscard] =
    useState(false);

  // Xử lý khi bấm Hủy hoặc ESC.
  function cancel() {
    if (busy) return;

    // Nếu người dùng đã nhập dữ liệu.
    if (Object.values(form).some(Boolean)) {
      setDiscard(true);
    } else {
      close();
    }
  }

  // Cập nhật giá trị của từng trường.
  function change<K extends keyof Draft>(
    key: K,
    value: Draft[K],
  ) {
    setForm({
      ...form,
      [key]: value,
    });

    // Xóa lỗi của trường đang chỉnh sửa.
    setErrors({
      ...errors,
      [key]: undefined,
    });

    setError("");
  }

  // Gọi API tạo tài khoản.
  async function submit() {
    if (busy) return;

    const issues = validate(form);

    setErrors(issues);

    if (
      !form.role ||
      Object.keys(issues).length
    ) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      const account = await accountsApi.create({
        fullName: form.fullName.trim(),

        email: form.email
          .trim()
          .toLowerCase(),

        phone: form.phone.trim(),

        role: form.role,

        password: form.password,
      });

      done({
        title: "Đã tạo tài khoản",

        message:
          account.fullName +
          " có thể đăng nhập vào Sage.",
      });

    } catch (error) {
      const code = getApiError(error).code;

      // Mã lỗi backend hiện có.
      if (
        code === "EMAIL EXIST" ||
        code === "EMAIL_ALREADY_EXISTS"
      ) {
        setErrors({
          email:
            "Email đã tồn tại. Hãy dùng địa chỉ khác.",
        });
      } else {
        setError(messageOf(error));
      }

    } finally {
      setBusy(false);
    }
  }

  // Modal xác nhận bỏ dữ liệu.
  if (discard) {
    return (
      <AccountFeedback
        open
        severity="destructive"

        title="Bỏ thông tin đã nhập?"

        description={
          "Tài khoản chưa được tạo. " +
          "Nếu tiếp tục, bạn sẽ mất thông tin vừa nhập."
        }

        primaryButtonLabel="Bỏ thay đổi"

        onClose={() => setDiscard(false)}

        onPrimaryAction={close}
      />
    );
  }

  // Hàm tạo Input dùng chung.
  function input(
    key: Exclude<keyof Draft, "role">,
    label: string,
    placeholder: string,
    type: string,
  ) {
    return (
      <FormField
        label={label}
        htmlFor={"create-" + key}
        required

        error={errors[key]}

        supportingText={
          key === "password"
            ? "Ít nhất 8 ký tự, gồm cả chữ và số."
            : undefined
        }
      >
        <Input
          id={"create-" + key}
          type={type}
          required
          disabled={busy}

          maxLength={
            key === "password"
              ? undefined
              : 255
          }

          autoComplete={
            key === "password"
              ? "new-password"
              : "off"
          }

          value={form[key]}

          placeholder={placeholder}

          error={!!errors[key]}

          onChange={(event) => {
            change(key, event.target.value);
          }}

          trailingIcon={
            key === "password" && (
              <button
                className="acc-icon"
                type="button"

                aria-label={
                  show
                    ? "Ẩn mật khẩu"
                    : "Hiện mật khẩu"
                }

                onClick={() => setShow(!show)}
              >
                {show ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            )
          }
        />
      </FormField>
    );
  }

  return (
    <AccountDialog
      title="Thêm tài khoản"
      variant="acc-create"
      onClose={cancel}
      busy={busy}
    >
      <p>
        Nhập thông tin đăng nhập và chọn vai trò
        cho người dùng.
      </p>

      <form
        className="acc-stack"
        noValidate

        onSubmit={(event) => {
          event.preventDefault();

          void submit();
        }}
      >
        {input(
          "fullName",
          "Họ và tên",
          "Nhập họ và tên",
          "text",
        )}

        {input(
          "email",
          "Email",
          "ten@example.com",
          "email",
        )}

        {input(
          "phone",
          "Số điện thoại",
          "Ví dụ: 0934621508",
          "tel",
        )}

        <FormField
          required
          label="Vai trò"
          htmlFor="create-role"
          error={errors.role}
        >
          <Select
            id="create-role"
            disabled={busy}

            placeholder="Chọn vai trò"

            options={roleOptions}

            value={form.role}

            onValueChange={(value) => {
              change(
                "role",
                value as Draft["role"],
              );
            }}

            error={!!errors.role}
          />
        </FormField>

        {input(
          "password",
          "Mật khẩu",
          "Nhập mật khẩu",
          show ? "text" : "password",
        )}

        {error && (
          <p
            className="acc-error"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="acc-actions">
          <Button
            variant="outline"
            type="button"
            disabled={busy}
            onClick={cancel}
          >
            Hủy
          </Button>

          <Button
            type="submit"
            loading={busy}
          >
            Tạo tài khoản
          </Button>
        </div>
      </form>
    </AccountDialog>
  );
}