import { useState } from "react";

import {
  useSearchParams,
} from "react-router-dom";

import type {
  Area,
  TableFilters as Query,
} from "../../../api/admin-tables.api";

import {
  FilterToolbar,
  FilterToolbarField,
} from "../../../components/ui/FilterToolbar";

import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";

const labels = {
  code: "Mã bàn",
  areaId: "Khu vực",
  active: "Trạng thái",
  partySize: "Số khách",
};

const keys = Object.keys(labels) as (keyof Query)[];

const statuses = [
  {
    value: "",
    label: "Tất cả trạng thái",
  },
  {
    value: "true",
    label: "Đang hoạt động",
  },
  {
    value: "false",
    label: "Tạm ngưng",
  },
];

// Chuyển query parameter trên URL thành tham số API.
export function readFilters(
  params: URLSearchParams,
): Query {
  const active = params.get("active");

  return {
    code:
      params.get("code")?.trim() || undefined,

    areaId: params.get("areaId")
      ? Number(params.get("areaId"))
      : undefined,

    active:
      active === "true"
        ? true
        : active === "false"
          ? false
          : undefined,

    partySize: params.get("partySize")
      ? Number(params.get("partySize"))
      : undefined,
  };
}

type Props = {
  areas: Area[];
  loading: boolean;
};

export function TableFilters({
  areas,
  loading,
}: Props) {
  // Bộ lọc đã áp dụng trên URL.
  const [params, apply] = useSearchParams();

  // Bộ lọc người dùng đang nhập.
  const [draft, setDraft] = useState(
    () => new URLSearchParams(params)
  );

  function change(
    key: keyof Query,
    value: string,
  ) {
    const next = new URLSearchParams(draft);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    setDraft(next);
  }

  // Người dùng bấm Áp dụng.
  function submit(next: URLSearchParams) {
    const clean = new URLSearchParams();

    for (const key of keys) {
      const value = next.get(key)?.trim();

      if (value) {
        clean.set(key, value);
      }
    }

    setDraft(clean);
    apply(clean);
  }

  // Chuyển dữ liệu khu vực sang options.
  const options = areas.map((area) => ({
    value: String(area.id),
    label: area.name,
  }));

  // Các chip thể hiện điều kiện đang áp dụng.
  const chips = keys
    .filter((key) => params.get(key))
    .map((id) => {
      const raw = params.get(id);

      const choices =
        id === "areaId"
          ? options
          : id === "active"
            ? statuses
            : [];

      const value =
        choices.find((item) => item.value === raw)
          ?.label ?? raw;

      return {
        id,

        label: `${labels[id]}: ${value}`,

        onRemove: () => {
          const next = new URLSearchParams(params);

          next.delete(id);

          submit(next);
        },
      };
    });

  return (
    <FilterToolbar
      loading={loading}

      activeFilters={chips}

      onApply={() => submit(draft)}

      onClear={() =>
        submit(new URLSearchParams())
      }

      canClear={
        draft.size > 0 || params.size > 0
      }

      helperText="Lọc theo mã bàn, khu vực, sức chứa và trạng thái."

      filters={({ disabled }) => (
        <>
          {/* Mã bàn */}
          <FilterToolbarField
            label="Mã bàn"
            htmlFor="ft-code"
            grow
          >
            <Input
              id="ft-code"
              placeholder="Nhập mã bàn"

              maxLength={20}

              value={draft.get("code") ?? ""}

              onChange={(event) =>
                change("code", event.target.value)
              }
            />
          </FilterToolbarField>

          {/* Khu vực */}
          <FilterToolbarField
            label="Khu vực"
            htmlFor="ft-area"
            grow
          >
            <Select
              id="ft-area"

              disabled={disabled}

              value={draft.get("areaId") ?? ""}

              options={[
                {
                  value: "",
                  label: "Tất cả khu vực",
                },
                ...options,
              ]}

              onValueChange={(value) =>
                change("areaId", value)
              }
            />
          </FilterToolbarField>

          {/* Số khách */}
          <FilterToolbarField
            label="Số khách"
            htmlFor="ft-size"
            width={142}
          >
            <Input
              id="ft-size"
              type="number"

              min={1}
              max={32767}

              placeholder="Tất cả"

              value={draft.get("partySize") ?? ""}

              onChange={(event) =>
                change("partySize", event.target.value)
              }
            />
          </FilterToolbarField>

          {/* Trạng thái */}
          <FilterToolbarField
            label="Trạng thái"
            htmlFor="ft-active"
            grow
          >
            <Select
              id="ft-active"

              disabled={disabled}

              value={draft.get("active") ?? ""}

              options={statuses}

              onValueChange={(value) =>
                change("active", value)
              }
            />
          </FilterToolbarField>
        </>
      )}
    />
  );
}