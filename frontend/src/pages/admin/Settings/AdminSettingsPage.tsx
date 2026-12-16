import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useBlocker,
  useSearchParams,
} from "react-router-dom";

import {
  CircleAlert,
} from "lucide-react";

import {
  groups,
  keys,
  settingsApi,
  type Group,
  type Settings,
} from "../../../api/admin-settings.api";

import {
  AppFeedbackModal,
} from "../../../components/ui/AppFeedbackModal";

import {
  Button,
} from "../../../components/ui/Button";

import {
  FeedbackAlert,
} from "../../../components/ui/FeedbackAlert";

import {
  Input,
} from "../../../components/ui/Input";

import {
  MobileNavigation,
} from "../Restaurant/AdminRestaurantPage";

import {
  useRestaurantData,
  useSave,
} from "../Restaurant/useRestaurant";

import {
  evaluate,
  rules,
  tabs,
  type Draft,
} from "./settings";

import {
  SettingsPreview,
} from "./SettingsPreview";

import "./AdminSettingsPage.css";

/**
 * Trang quản lý cấu hình nghiệp vụ.
 */
export function AdminSettingsPage() {
  const [params] = useSearchParams();

  // Xác định tab dựa vào URL.
  const group =
    groups.find(
      g => g === params.get("tab"),
    ) ?? "booking";

  // Chỉ tải toàn bộ cấu hình khi mở trang.
  const {
    value,
    setValue,
    error,
    retry,
  } = useRestaurantData(settingsApi.get);

  return (
    <div className="rst-page cfg">
      <MobileNavigation />

      <Panel
        key={group}
        group={group}
        data={value}
        onSaved={setValue}
        error={error}
        retry={retry}
      />
    </div>
  );
}

type Props = {
  group: Group;

  data: Settings | undefined;

  onSaved: (data: Settings) => void;

  error: string;

  retry: () => void;
};

/**
 * Nội dung của từng tab cấu hình.
 */
function Panel({
  group,
  data,
  onSaved,
  error,
  retry,
}: Props) {
  // ========================================
  // STATE
  // ========================================

  // null = chế độ xem.
  // {} = bắt đầu chỉnh sửa.
  const [draft, setDraft] =
    useState<Draft | null>(null);

  const [dialog, setDialog] =
    useState<"save" | "discard" | null>(
      null,
    );

  const [notice, setNotice] =
    useState("");

  const {
    busy,
    save,
    error: saveError,
    setError,
  } = useSave();

  // ========================================
  // KIỂM TRA DỮ LIỆU
  // ========================================

  const result =
    data &&
    evaluate(
      data,
      group,
      draft ?? {},
    );

  const editing = draft !== null;

  const invalid =
    !!result &&
    Object.keys(result.errors).length > 0;

  const dirty =
    editing &&
    (
      invalid ||
      !!result?.summary.length
    );

  // ========================================
  // CHẶN RỜI TRANG KHI CHƯA LƯU
  // ========================================

  const blocker = useBlocker(
    dirty || busy,
  );

  const leaving =
    blocker.state === "blocked";

  const discard =
    dialog === "discard" ||
    (leaving && dirty && !busy);

  /**
   * Sau khi đã bỏ thay đổi hoặc lưu xong,
   * tiếp tục điều hướng đang bị chặn.
   */
  useEffect(() => {
    if (!dirty && !busy) {
      blocker.proceed?.();
    }
  }, [blocker, dirty, busy]);

  /**
   * Cảnh báo khi refresh hoặc đóng trình duyệt.
   */
  useEffect(() => {
    if (!dirty) return;

    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();

      e.returnValue = true;
    }

    window.addEventListener(
      "beforeunload",
      warn,
    );

    return () => {
      window.removeEventListener(
        "beforeunload",
        warn,
      );
    };
  }, [dirty]);

  // ========================================
  // ĐÓNG MODAL
  // ========================================

  function close() {
    setDialog(null);

    blocker.reset?.();
  }

  // ========================================
  // HỦY CHỈNH SỬA
  // ========================================

  function cancel() {
    setDraft(null);

    setError("");

    setDialog(null);
  }

  // ========================================
  // LƯU CẤU HÌNH
  // ========================================

  async function apply() {
    if (
      !result ||
      invalid ||
      !dirty ||
      busy
    ) {
      return;
    }

    await save(async () => {
      const updated =
        await settingsApi.update(
          group,
          result.patch,
        );

      // Cập nhật toàn bộ dữ liệu từ response.
      onSaved(updated);

      // Thoát chế độ chỉnh sửa.
      setDraft(null);

      // Hiển thị thông báo thành công.
      setNotice(
        result.summary.join(" · "),
      );
    });

    setDialog(null);
  }

  // ========================================
  // GIAO DIỆN
  // ========================================

  return (
    <>
      {/* HEADER */}
      <div className="rst-header">
        <div>
          <h1>Cấu hình</h1>

          <p className="rst-wide">
            Quản lý quy tắc nhận đặt bàn
            và xử lý đơn tại Sage.
          </p>
        </div>

        {data && !editing && (
          <Button
            onClick={() => {
              setNotice("");

              setDraft({});
            }}
          >
            Chỉnh sửa
          </Button>
        )}
      </div>

      {/* THANH CHUYỂN TAB */}
      <nav
        className="rst-tabs"
        aria-label="Cấu hình nghiệp vụ"
      >
        {groups.map(g => (
          <Link
            key={g}
            to={"?tab=" + g}
            aria-current={
              group === g
                ? "page"
                : undefined
            }
          >
            <span className="rst-wide">
              {tabs[g][0]}
            </span>

            <span className="rst-small">
              {tabs[g][1]}
            </span>
          </Link>
        ))}
      </nav>

      {/* THÔNG BÁO THÀNH CÔNG */}
      {notice && (
        <FeedbackAlert
          variant="success"
          title="Đã lưu cấu hình"
          message={notice}
        />
      )}

      {/* LỖI KHI TẢI DỮ LIỆU */}
      {error ? (
        <div
          className="rst-card rst-empty"
          role="alert"
        >
          <CircleAlert size={32} />

          <h2>
            {error.startsWith("Thiếu cấu hình")
              ? "Thiếu cấu hình"
              : "Không tải được cấu hình"}
          </h2>

          <p>{error}</p>

          <Button onClick={retry}>
            Thử lại
          </Button>
        </div>
      ) : !result ? (
        /* LOADING */
        <div
          className="rst-card rst-loading"
          role="status"
          aria-label="Đang tải"
        >
          <div />
          <div />
          <div />
        </div>
      ) : (
        /* NỘI DUNG CẤU HÌNH */
        <form
          className="cfg-grid"
          noValidate
          onSubmit={e => {
            e.preventDefault();

            if (
              dirty &&
              !invalid &&
              !busy
            ) {
              setDialog("save");
            }
          }}
        >
          {/* CỘT BÊN TRÁI */}
          <section className="rst-card">
            <h2>
              {tabs[group][0]}
            </h2>

            <p className="rst-sub cfg-description">
              {tabs[group][2]}
            </p>

            {keys[group].map(k => {
              const [label,unit,hint,locked,] = rules[k];

              const editable = editing && !locked;

              const problem = result.errors[k];

              return (
                <div key={k} className="cfg-row">
                  {/* TÊN VÀ MÔ TẢ */}
                  <div>
                    {editable ? (
                      <label htmlFor={k}>
                        {label}
                      </label>
                    ) : (
                      <strong>
                        {label}
                      </strong>
                    )}

                    <p
                      id={k + "-hint"}
                      aria-live="polite"
                      className={
                        problem
                          ? "rst-error"
                          : "rst-sub"
                      }
                    >
                      {problem || hint}
                    </p>
                  </div>

                  {/* GIÁ TRỊ CẤU HÌNH */}
                  <div className="cfg-value">
                    {editable ? (
                      <Input
                        id={k}
                        inputMode="numeric"
                        disabled={busy}
                        error={!!problem}
                        aria-describedby={
                          k +
                          "-hint " +
                          k +
                          "-unit"
                        }
                        value={
                          draft?.[k] ??
                          String(result.values[k])
                        }
                        onChange={e => {
                          setError("");

                          setDraft({
                            ...draft,
                            [k]: e.target.value,
                          });
                        }}
                      />
                    ) : (
                      <strong>
                        {result.values[k]}
                      </strong>
                    )}

                    <span
                      className="rst-sub"
                      id={k + "-unit"}
                    >
                      {unit}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          {/* CỘT BÊN PHẢI */}
          <aside className="cfg-side">
            <SettingsPreview
              group={group}
              values={result.values}
              editing={editing}
              invalid={invalid}
            />

            {/* LỖI KHI LƯU */}
            {saveError && (
              <p
                role="alert"
                className="cfg-failure"
              >
                {saveError}
              </p>
            )}

            {/* NÚT THAO TÁC */}
            {editing && (
              <div className="rst-tools">
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    dirty
                      ? setDialog("discard")
                      : cancel()
                  }
                >
                  Hủy
                </Button>

                <Button
                  type="submit"
                  disabled={
                    !dirty ||
                    invalid ||
                    busy
                  }
                >
                  {saveError
                    ? "Thử lưu lại"
                    : "Lưu thay đổi"}
                </Button>
              </div>
            )}
          </aside>
        </form>
      )}

      {/* MODAL XÁC NHẬN */}
      {(dialog || discard) && (
        <AppFeedbackModal
          open
          showCloseButton={false}
          severity={
            discard
              ? "destructive"
              : "confirm"
          }
          title={
            discard
              ? "Bỏ thay đổi?"
              : "Áp dụng thay đổi?"
          }
          description={
            discard
              ? "Các thay đổi chưa lưu sẽ bị mất."
              : result?.summary.map(line => (
                  <span
                    className="cfg-line"
                    key={line}
                  >
                    {line}
                  </span>
                ))
          }
          primaryButtonLabel={
            discard
              ? "Bỏ thay đổi"
              : "Áp dụng"
          }
          secondaryButtonLabel="Quay lại"
          loading={busy}
          loadingLabel="Đang lưu..."
          onClose={close}
          onPrimaryAction={
            discard
              ? cancel
              : apply
          }
        />
      )}
    </>
  );
}