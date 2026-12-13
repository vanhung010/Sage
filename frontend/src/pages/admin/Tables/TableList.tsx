import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import type {
  AdminTable,
} from "../../../api/admin-tables.api";

import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";

import {DataTable,type DataTableColumn,} from "../../../components/ui/DataTable";

// Badge trạng thái dùng chung cho danh sách và chi tiết.
export function TableStatus({ active,}: {active: boolean;}) {
  return (
    <Badge variant={active ? "active" : "inactive"}>
      {active ? "Đang hoạt động" : "Tạm ngưng"}
    </Badge>
  );
}

type Props = {rows: AdminTable[]; loading: boolean; error?: string; retry: () => void; };

export function TableList({rows, loading, error, retry,}: Props) {
  const navigate = useNavigate();

  // Giữ lại bộ lọc khi điều hướng.
  const { search } = useLocation();

  function detail(table: AdminTable) {
    return `/admin/tables/${table.id}${search}`;
  }

  // Click vào một hàng.
  function view(table: AdminTable) {
    navigate(detail(table));
  }

  // Hiển thị mã bàn.
  function code(table: AdminTable) {
    return (
      <Link
        to={detail(table)}
        className="at-code"
        onClick={(e) => e.stopPropagation()}
      >
        {table.code}
      </Link>
    );
  }

  // Nút chỉnh sửa.
  function edit(table: AdminTable) {
    return (
      <Button
        type="button"
        variant="ghost"
        aria-label={`Sửa bàn ${table.code}`}

        onClick={(event) => {
          event.stopPropagation();

          navigate(
            `/admin/tables/${table.id}/edit${search}`
          );
        }}
      >
        Sửa
      </Button>
    );
  }

  // Khai báo các cột.
  const columns: DataTableColumn<AdminTable>[] = [
    {
      id: "code",
      header: "Mã bàn",
      width: 110,
      render: code,
    },

    {
      id: "area",
      header: "Khu vực",
      width: 200,

      render: (table) => table.area.name,
    },

    {
      id: "min",
      header: "Tối thiểu",
      width: 115,

      render: (table) =>
        `${table.minCapacity} khách`,
    },

    {
      id: "max",
      header: "Tối đa",
      width: 115,

      render: (table) =>
        `${table.maxCapacity} khách`,
    },

    {
      id: "active",
      header: "Trạng thái",
      width: 170,

      render: (table) => (
        <TableStatus active={table.active} />
      ),
    },

    {
      id: "actions",
      header: "Thao tác",
      width: 110,
      align: "center",

      render: edit,
    },
  ];

  // Thống kê trạng thái bàn.
  const count = rows.filter(
    (table) => table.active
  ).length;

  const summary =
    `${rows.length} bàn · ` +
    `${count} đang hoạt động · ` +
    `${rows.length - count} tạm ngưng`;

  const hasRows =
    !loading && !error && rows.length > 0;

  return (
    <>
      {/* Desktop */}
      <DataTable
        columns={columns}
        data={rows}

        getRowKey={(table) => table.id}

        onRowClick={view}

        caption="Danh sách bàn"

        className={hasRows ? "at-desktop" : ""}

        loading={loading}
        error={error}
        onRetry={retry}

        showPagination={false}

        summary={summary}

        emptyTitle={
          search
            ? "Không có bàn phù hợp"
            : "Chưa có bàn"
        }

        emptyDescription={
          search
            ? "Thử thay đổi hoặc xóa bộ lọc."
            : "Chọn Thêm bàn để tạo bàn đầu tiên."
        }
      />

      {/* Mobile */}
      {hasRows && (
        <div className="at-mobile">
          {rows.map((table) => (
            <article
              key={table.id}
              className="at-card"

              onClick={() => view(table)}
            >
              <div className="at-line">
                {code(table)}

                <TableStatus active={table.active} />
              </div>

              <div className="at-line">
                <span>
                  {table.area.name} ·{" "}
                  {table.minCapacity}–
                  {table.maxCapacity} khách
                </span>

                {edit(table)}
              </div>
            </article>
          ))}

          <p>{summary}</p>
        </div>
      )}
    </>
  );
}