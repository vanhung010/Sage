import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  Link,
  useBlocker,
} from "react-router-dom";

import {
  CalendarDays,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

import {
  restaurantApi,
  type ProfileForm,
  type Restaurant,
} from "../../../api/admin-restaurant.api";

import {
  AppFeedbackModal,
} from "../../../components/ui/AppFeedbackModal";

import {
  Button,
} from "../../../components/ui/Button";

import {
  FormField,
} from "../../../components/ui/FormField";

import {
  Input,
} from "../../../components/ui/Input";

import {
  Textarea,
} from "../../../components/ui/Textarea";

import cover from "../../../assets/background/background1.webp";

import {
  dateText,
  scheduleText,
} from "./restaurant";

import {
  useRestaurantData,
  useSave,
} from "./useRestaurant";

import {
  RestaurantSection,
  type Notice,
} from "./RestaurantSection";


// ======================================================
// 1. COMPONENT QUẢN LÝ THÔNG TIN NHÀ HÀNG
// ======================================================

export function RestaurantProfile({
  children,
}: {
  children: ReactNode;
}) {
  // Lấy thông tin nhà hàng từ API.
  const {
    value,
    setValue,
    error,
    retry,
  } = useRestaurantData(restaurantApi.get);

  // false: xem thông tin.
  // true: chỉnh sửa thông tin.
  const [editing, setEditing] = useState(false);

  // Thông báo sau khi cập nhật thành công.
  const [notice, setNotice] = useState<Notice>();

  return (
    <RestaurantSection
      tabs={children}
      error={error}
      retry={retry}
      notice={notice}

      action={
        value &&
        !editing && (
          <Button
            onClick={() => {
              setNotice(undefined);
              setEditing(true);
            }}
          >
            Chỉnh sửa
          </Button>
        )
      }
    >
      {value && (
        editing ? (
          <ProfileEditor
            profile={value}

            cancel={() => {
              setEditing(false);
            }}

            saved={next => {
              // Cập nhật dữ liệu từ response PATCH.
              setValue(next);

              // Quay lại giao diện xem thông tin.
              setEditing(false);

              // Hiển thị thông báo thành công.
              setNotice({
                title: "Đã lưu thông tin nhà hàng",
                message:
                  "Thông tin mới đã được lưu thành công.",
              });
            }}
          />
        ) : (
          <ProfileView profile={value} />
        )
      )}
    </RestaurantSection>
  );
}


// ======================================================
// 2. COMPONENT HIỂN THỊ THÔNG TIN NHÀ HÀNG
// ======================================================

function ProfileView({
  profile,
}: {
  profile: Restaurant;
}) {
  // Ngày nghỉ đặc biệt gần nhất.
  const next = profile.nextSpecialClosedDay;

  // Danh sách thông tin liên hệ.
  const contacts = [
    {
      Icon: MapPin,
      label: "Địa chỉ",
      value: profile.address,
    },
    {
      Icon: Phone,
      label: "Điện thoại",
      value: profile.phone,
    },
    {
      Icon: Mail,
      label: "Email",
      value: profile.contactEmail,
    },
  ];

  // Các liên kết chuyển nhanh sang tab khác.
  const shortcuts = [
    {
      Icon: Clock,
      tab: "hours",
      label: "Giờ mở cửa hôm nay",

      value: scheduleText(
        profile.todayOpeningHour,
      ),
    },
    {
      Icon: CalendarDays,
      tab: "holidays",
      label: "Ngày nghỉ tiếp theo",

      value: next
        ? [
            dateText(next.closedDate),
            next.reason,
          ]
            .filter(Boolean)
            .join("  ·  ")
        : "Chưa có ngày nghỉ",
    },
  ];

  return (
    <div className="rst-profile">

      {/* CỘT BÊN TRÁI - GIỚI THIỆU NHÀ HÀNG */}
      <article className="rst-card rst-story">

        {/* Ảnh bìa chỉ hiển thị */}
        <img
          src={profile.coverImageUrl || cover}
          alt="Không gian nhà hàng"

          onError={e => {
            // Sử dụng ảnh mặc định nếu URL bị lỗi.
            if (
              e.currentTarget.getAttribute("src") !== cover
            ) {
              e.currentTarget.src = cover;
            }
          }}
        />

        <div>
          <small>VỀ NHÀ HÀNG</small>

          <h2>
            {profile.name || "Chưa đặt tên"}
          </h2>

          <p>
            {profile.description ||
              "Chưa có nội dung giới thiệu."}
          </p>
        </div>
      </article>


      {/* CỘT BÊN PHẢI */}
      <div className="rst-side">

        {/* THÔNG TIN LIÊN HỆ */}
        <section className="rst-card rst-contacts">

          <h2>Thông tin liên hệ</h2>

          {contacts.map(
            ({ Icon, label, value }) => (
              <div key={label}>

                <span className="rst-circle">
                  <Icon
                    size={20}
                    aria-hidden
                  />
                </span>

                <div>
                  <small>{label}</small>

                  {value || "Chưa cập nhật"}
                </div>

              </div>
            ),
          )}
        </section>


        {/* LỊCH HOẠT ĐỘNG */}
        <section className="rst-card rst-links">

          <h2>Lịch hoạt động</h2>

          {shortcuts.map(
            ({ Icon, tab, label, value }) => (
              <Link
                key={tab}
                to={"?tab=" + tab}
              >
                <Icon
                  size={20}
                  aria-hidden
                />

                <div>
                  <strong>{label}</strong>

                  {value}
                </div>

                <ChevronRight
                  size={20}
                  aria-hidden
                />
              </Link>
            ),
          )}

        </section>

      </div>
    </div>
  );
}


// ======================================================
// 3. COMPONENT CHỈNH SỬA THÔNG TIN NHÀ HÀNG
// ======================================================

function ProfileEditor({
  profile,
  cancel,
  saved,
}: {
  profile: Restaurant;
  cancel: () => void;
  saved: (next: Restaurant) => void;
}) {
  // Chỉ lấy các trường được phép chỉnh sửa.
  // Không đưa ảnh bìa và lịch hoạt động vào form.
  const original: ProfileForm = {
    name: profile.name ?? "",
    description: profile.description ?? "",
    address: profile.address ?? "",
    phone: profile.phone ?? "",
    contactEmail: profile.contactEmail ?? "",
  };


  // ====================================================
  // STATE
  // ====================================================

  // Dữ liệu đang chỉnh sửa.
  const [form, setForm] = useState(original);

  // Lỗi validation của từng trường.
  const [errors, setErrors] = useState<
    Partial<ProfileForm>
  >({});

  // Trạng thái modal xác nhận bỏ thay đổi.
  const [discard, setDiscard] = useState(false);

  // Hook thực hiện lưu dữ liệu.
  const {
    busy,
    error,
    save,
  } = useSave();


  // ====================================================
  // KIỂM TRA CÁC TRƯỜNG ĐÃ THAY ĐỔI
  // ====================================================

  const changes: Partial<ProfileForm> = {};

  for (
    const key of Object.keys(original) as
      (keyof ProfileForm)[]
  ) {
    if (form[key].trim() !== original[key]) {
      changes[key] = form[key].trim();
    }
  }

  // true nếu người dùng đã thay đổi dữ liệu.
  const dirty = Object.keys(changes).length > 0;


  // ====================================================
  // CHẶN CHUYỂN TRANG KHI CHƯA LƯU
  // ====================================================

  const blocker = useBlocker(dirty || busy);

  // Cảnh báo khi người dùng refresh hoặc đóng trình duyệt.
  useEffect(() => {
    if (!dirty) return;

    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();

      event.returnValue = true;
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


  // ====================================================
  // VALIDATION VÀ SUBMIT FORM
  // ====================================================

  function submit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const issues: Partial<ProfileForm> = {};

    // Validate tên nhà hàng.
    if (!form.name.trim()) {
      issues.name = "Nhập tên nhà hàng.";
    }

    // Validate địa chỉ.
    if (!form.address.trim()) {
      issues.address = "Nhập địa chỉ.";
    }

    // Validate số điện thoại.
    if (!form.phone.trim()) {
      issues.phone = "Nhập số điện thoại.";
    }

    // Validate email.
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.contactEmail.trim(),
      )
    ) {
      issues.contactEmail =
        "Nhập email hợp lệ, ví dụ hello@sage.vn.";
    }

    // Cập nhật lỗi validation.
    setErrors(issues);

    // Tìm trường bị lỗi đầu tiên.
    const first = Object.keys(issues)[0];

    if (first) {
      document
        .getElementById("rst-" + first)
        ?.focus();

      return;
    }

    // Chỉ gọi API khi có dữ liệu thay đổi.
    if (dirty) {
      void save(async () => {
        const result =
          await restaurantApi.update(changes);

        // Trả dữ liệu mới về component cha.
        saved(result);
      });
    }
  }


  // ====================================================
  // HÀM RENDER INPUT VÀ TEXTAREA DÙNG CHUNG
  // ====================================================

  function field(
    key: keyof ProfileForm,
    label: string,
    type = "text",
  ) {
    // Giới thiệu là trường không bắt buộc.
    const required = key !== "description";

    const props = {
      id: "rst-" + key,

      name: key,

      required,

      value: form[key],

      disabled: busy,

      error: Boolean(errors[key]),

      onChange: (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement
        >,
      ) => {
        // Cập nhật giá trị vào form.
        setForm({
          ...form,
          [key]: e.target.value,
        });

        // Xóa lỗi của trường đang nhập.
        setErrors({
          ...errors,
          [key]: undefined,
        });
      },
    };

    return (
      <FormField
        label={label}
        htmlFor={props.id}
        required={required}
        error={errors[key]}
      >
        {key === "description" ? (
          <Textarea {...props} />
        ) : (
          <Input
            {...props}
            type={type}
            maxLength={
              key === "phone" ? 50 : 255
            }
          />
        )}
      </FormField>
    );
  }


  // ====================================================
  // GIAO DIỆN CHỈNH SỬA
  // ====================================================

  return (
    <>
      <form
        noValidate
        className="rst-edit"
        onSubmit={submit}
      >

        <div className="rst-edit-grid">

          {/* CỘT TRÁI - THÔNG TIN NHÀ HÀNG */}
          <section className="rst-card rst-stack">

            <h2>Thông tin nhà hàng</h2>

            {field(
              "name",
              "Tên nhà hàng",
            )}

            {field(
              "description",
              "Giới thiệu",
            )}

          </section>


          {/* CỘT PHẢI - THÔNG TIN LIÊN HỆ */}
          <section className="rst-card rst-stack">

            <h2>Thông tin liên hệ</h2>

            {field(
              "address",
              "Địa chỉ",
            )}

            {field(
              "phone",
              "Điện thoại",
              "tel",
            )}

            {field(
              "contactEmail",
              "Email liên hệ",
              "email",
            )}

          </section>

        </div>


        {/* THÔNG BÁO LỖI TỪ BACKEND */}
        {error && (
          <p
            className="rst-error"
            role="alert"
          >
            {error}
          </p>
        )}


        {/* NÚT THAO TÁC */}
        <div className="rst-actions">

          <Button
            variant="outline"
            type="button"
            disabled={busy}

            onClick={() => {
              // Có thay đổi thì xác nhận trước khi hủy.
              if (dirty) {
                setDiscard(true);
              } else {
                cancel();
              }
            }}
          >
            Hủy
          </Button>

          <Button
            type="submit"
            loading={busy}
            disabled={!dirty}
          >
            Lưu thay đổi
          </Button>

        </div>

      </form>


      {/* MODAL XÁC NHẬN BỎ THAY ĐỔI */}
      {(discard || blocker.state === "blocked") &&
        !busy && (
          <AppFeedbackModal
            open

            severity="destructive"

            title="Bỏ thay đổi?"

            description={
              "Những thay đổi bạn vừa nhập sẽ không được lưu."
            }

            primaryButtonLabel="Bỏ thay đổi"

            secondaryButtonLabel="Quay lại"

            onClose={() => {
              // Tiếp tục chỉnh sửa.
              setDiscard(false);

              blocker.reset?.();
            }}

            onPrimaryAction={() => {
              // Người dùng đang chuyển sang trang khác.
              if (blocker.state === "blocked") {
                blocker.proceed();
              } else {
                // Người dùng nhấn nút Hủy.
                cancel();
              }
            }}
          />
        )}
    </>
  );
}