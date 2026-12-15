import { useState } from "react";

import { Search } from "lucide-react";

import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";

import {
  FilterToolbar,
  FilterToolbarField,
} from "../../../components/ui/FilterToolbar";

import type {
  AccountQuery,
} from "../../../api/admin-accounts.api";

import {
  roleOptions,
  labels,
} from "./account";

import { AccountDialog } from "./AccountDialog";

// Chỉ lấy các thuộc tính liên quan đến bộ lọc.
export type Filters = Omit<
  AccountQuery,
  "size" | "page"
>;

const statuses = [
  {
    value: "",
    label: "Tất cả trạng thái",
  },
  {
    value: "false",
    label: "Đang hoạt động",
  },
  {
    value: "true",
    label: "Đã khóa",
  },
];

type Props = {
  applied: Filters;
  mobile: boolean;
  apply: (value: Filters) => void;
};

export function AccountFilters({
  applied,
  mobile,
  apply,
}: Props) {
  // Dữ liệu đang nhập trên giao diện.
  const [draft, setDraft] =
    useState<Filters>(applied);

  // Trạng thái modal bộ lọc trên mobile.
  const [open, setOpen] =
    useState(false);

  // Lưu bộ lọc trước khi mở modal.
  const [beforeOpen, setBeforeOpen] =
    useState<Filters>({});

  // Kiểm tra có đang áp dụng bộ lọc hay không.
  const active = Boolean(
    applied.search ||
    applied.role ||
    applied.locked != null
  );

  const summary = [
    applied.search && `“${applied.search}”`,

    applied.role && labels[applied.role],

    applied.locked != null &&
      (
        applied.locked
          ? "Đã khóa"
          : "Đang hoạt động"
      ),
  ]
    .filter(Boolean)
    .join(" · ");

  // Gửi bộ lọc lên component cha.
  function submit(value: Filters) {
    const next = {
      ...value,

      search:
        value.search?.trim() || undefined,
    };

    setDraft(next);
    setOpen(false);

    apply(next);
  }

  // Ô tìm kiếm dùng chung desktop và mobile.
  function search(short = false) {
    return (
      <Input
        id={
          short
            ? "accounts-quick"
            : "accounts-search"
        }
        type="search"
        aria-label="Tìm kiếm"

        leadingIcon={
          <Search
            size={20}
            aria-hidden
          />
        }

        placeholder={
          mobile
            ? "Tên, email, SĐT"
            : "Họ tên, email hoặc số điện thoại"
        }

        value={draft.search ?? ""}

        onChange={(event) => {
          setDraft({
            ...draft,
            search: event.target.value,
          });
        }}
      />
    );
  }

  // Các trường lọc dùng chung.
  const fields = (
    <>
      <FilterToolbarField
        label="Tìm kiếm"
        htmlFor="accounts-search"
        grow
      >
        {search()}
      </FilterToolbarField>

      <FilterToolbarField
        label="Vai trò"
        htmlFor="accounts-role"
        width={242}
      >
        <Select
          id="accounts-role"
          value={draft.role ?? ""}

          options={[
            {
              value: "",
              label: "Tất cả vai trò",
            },
            ...roleOptions,
          ]}

          onValueChange={(value) => {
            setDraft({
              ...draft,

              role: (
                value || undefined
              ) as Filters["role"],
            });
          }}
        />
      </FilterToolbarField>

      <FilterToolbarField
        label="Trạng thái"
        htmlFor="accounts-locked"
        width={242}
      >
        <Select
          id="accounts-locked"
          options={statuses}

          value={String(draft.locked ?? "")}

          onValueChange={(value) => {
            setDraft({
              ...draft,

              locked:
                value === ""
                  ? undefined
                  : value === "true",
            });
          }}
        />
      </FilterToolbarField>
    </>
  );

  // Desktop.
  if (!mobile) {
    return (
      <FilterToolbar
        filters={() => fields}

        onApply={() => submit(draft)}

        canClear={
          active ||
          Boolean(
            draft.search ||
            draft.role ||
            draft.locked != null
          )
        }

        onClear={() => submit({})}

        helperText={
          active
            ? "Đang lọc theo " + summary
            : "Tìm theo họ tên, email hoặc số điện thoại."
        }
      />
    );
  }

  // Hủy thay đổi bộ lọc trên mobile.
  function cancel() {
    setDraft(beforeOpen);
    setOpen(false);
  }

  // Mobile.
  return (
    <>
      <form
        className="acc-search"

        onSubmit={(event) => {
          event.preventDefault();
          submit(draft);
        }}
      >
        {search(true)}

        <Button
          type="button"
          variant="outline"

          onClick={() => {
            setBeforeOpen(draft);
            setOpen(true);
          }}
        >
          Bộ lọc
        </Button>
      </form>

      {active && (
        <div className="acc-line">
          <span>{summary}</span>

          <Button
            variant="ghost"
            onClick={() => submit({})}
          >
            Xóa bộ lọc
          </Button>
        </div>
      )}

      {open && (
        <AccountDialog
          title="Lọc tài khoản"
          onClose={cancel}
        >
          <form
            className="acc-stack"

            onSubmit={(event) => {
              event.preventDefault();
              submit(draft);
            }}
          >
            {fields}

            <div className="acc-actions">
              <Button
                type="button"
                variant="outline"
                onClick={cancel}
              >
                Hủy
              </Button>

              <Button type="submit">
                Áp dụng
              </Button>
            </div>
          </form>
        </AccountDialog>
      )}
    </>
  );
}