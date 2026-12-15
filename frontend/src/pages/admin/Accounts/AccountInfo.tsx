import type {
  Account,
} from "../../../api/admin-accounts.api";

import { Badge } from "../../../components/ui/Badge";

import {
  DataTableText,
} from "../../../components/ui/DataTable";

export function AccountIdentity({
  account,
}: {
  account: Account;
}) {
  return (
    <DataTableText
      primary={account.fullName}
      secondary={account.email}
    />
  );
}

export function AccountStatus({
  locked,
}: {
  locked: boolean;
}) {
  return (
    <Badge
      variant={locked ? "locked" : "active"}
    >
      {locked
        ? "Đã khóa"
        : "Đang hoạt động"}
    </Badge>
  );
}