import { Search } from "lucide-react";

import type {
  Account,
} from "../../../api/admin-accounts.api";

import type {
  PageResponse,
} from "../../../types/api";

import {
  DataTable,
  DataTableState,
  type DataTableColumn,
} from "../../../components/ui/DataTable";

import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";

import {
  AccountIdentity,
  AccountStatus,
} from "./AccountInfo";

import {
  formatPhone,
  labels,
} from "./account";

type Props = {
  data?: PageResponse<Account>;
  error?: string;
  mobile: boolean;
  userId: number;

  open: (id: number) => void;
  go: (page: number) => void;
  retry: () => void;
};

export function AccountList({
  data,
  error,
  mobile,
  userId,
  open,
  go,
  retry,
}: Props) {
  const emptyTitle =
    "Không tìm thấy tài khoản";

  const emptyDescription =
    "Hãy thử tên, email hoặc số điện thoại khác.";

  function action(account: Account) {
    return (
      <span className="acc-action">
        <Button
          variant="ghost"
          onClick={() => open(account.id)}
        >
          Chi tiết
        </Button>

        {account.id === userId && (
          <Badge>Bạn</Badge>
        )}
      </span>
    );
  }

  // Giao diện điện thoại.
  if (mobile) {
    if (error) {
      return (
        <DataTableState
          title="Không thể tải danh sách"
          description={error}
          variant="error"
          onRetry={retry}
        />
      );
    }

    if (!data) {
      return (
        <p role="status">
          Đang tải tài khoản…
        </p>
      );
    }

    if (!data.content.length) {
      return (
        <DataTableState
          title={emptyTitle}
          description={emptyDescription}
          variant="empty"
          icon={<Search />}
        />
      );
    }

    const start = data.page * data.size;

    return (
      <>
        {data.content.map((account) => (
          <article
            className="acc-card"
            key={account.id}
            onClick={(event) => {
              if (
                !(event.target as Element)
                  .closest("button")
              ) {
                open(account.id);
              }
            }}
          >
            <AccountIdentity account={account} />

            <div className="acc-line">
              {labels[account.role]}

              <AccountStatus
                locked={account.locked}
              />
            </div>

            <div className="acc-line">
              {formatPhone(account.phone)}

              {action(account)}
            </div>
          </article>
        ))}

        <div className="acc-line">
          <span>
            {start + 1}–
            {start + data.content.length}
            {" "}trong {data.totalElements} tài khoản
          </span>

          <span className="acc-action">
            {!data.first && (
              <Button
                variant="outline"
                onClick={() => go(data.page - 1)}
              >
                Trang trước
              </Button>
            )}

            {!data.last && (
              <Button
                variant="outline"
                onClick={() => go(data.page + 1)}
              >
                Trang sau
              </Button>
            )}
          </span>
        </div>
      </>
    );
  }

  // Giao diện desktop.
  const columns: DataTableColumn<Account>[] = [
    {
      id: "identity",
      header: "Tài khoản",
      width: 258,

      render: (account) => (
        <AccountIdentity account={account} />
      ),
    },

    {
      id: "phone",
      header: "Số điện thoại",
      width: 143,

      render: (account) =>
        formatPhone(account.phone),
    },

    {
      id: "role",
      header: "Vai trò",
      width: 135,

      render: (account) =>
        labels[account.role],
    },

    {
      id: "locked",
      header: "Trạng thái",
      width: 165,

      render: (account) => (
        <AccountStatus locked={account.locked} />
      ),
    },

    {
      id: "actions",
      header: "Thao tác",
      width: 152,

      render: action,
    },
  ];

  return (
    <DataTable
      caption="Danh sách tài khoản"
      columns={columns}
      data={data?.content ?? []}
      getRowKey={(account) => account.id}

      onRowClick={(account) => {
        open(account.id);
      }}

      loading={!data && !error}
      error={error}
      onRetry={retry}

      itemLabel="tài khoản"

      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      emptyIcon={<Search />}

      pagination={
        data && {
          page: data.page,
          size: data.size,
          totalElements: data.totalElements,
          onPageChange: go,
        }
      }
    />
  );
}