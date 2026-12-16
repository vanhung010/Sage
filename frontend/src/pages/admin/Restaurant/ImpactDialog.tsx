import {
  useEffect,
  useState,
} from "react";

import { Link } from "react-router-dom";

import { TriangleAlert } from "lucide-react";

import {
  staffReservationApi,
} from "../../../api/staff-reservation.api";

import {
  AppFeedbackModal,
} from "../../../components/ui/AppFeedbackModal";

import {
  Button,
} from "../../../components/ui/Button";

import { vnZone } from "./restaurant";


// ======================================================
// FORMAT NGÀY VÀ THỜI GIAN
// ======================================================

const dateFormat = new Intl.DateTimeFormat(
  "vi-VN",
  {
    timeZone: vnZone,
    dateStyle: "short",
  },
);

const timeFormat = new Intl.DateTimeFormat(
  "vi-VN",
  {
    timeZone: vnZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  },
);


// ======================================================
// COMPONENT HIỂN THỊ MỘT ĐƠN ĐẶT BÀN
// ======================================================

function ReservationLine({
  id,
}: {
  id: number;
}) {
  const [detail, setDetail] = useState(
    "Đang tải giờ đặt…",
  );


  // ====================================================
  // LẤY CHI TIẾT ĐƠN ĐẶT BÀN
  // ====================================================

  useEffect(() => {
    const controller = new AbortController();

    staffReservationApi
      .getDetail(id, controller.signal)

      .then(data => {
        if (controller.signal.aborted) return;

        const start = new Date(data.startTime);

        const end = new Date(data.endTime);

        setDetail(
          dateFormat.format(start) +
          "  ·  " +
          timeFormat.format(start) +
          " – " +
          timeFormat.format(end),
        );
      })

      .catch(() => {
        if (!controller.signal.aborted) {
          // Vẫn cho phép mở chi tiết nếu API lỗi.
          setDetail("Xem chi tiết đơn");
        }
      });

    return () => {
      controller.abort();
    };
  }, [id]);


  // ====================================================
  // GIAO DIỆN MỘT ĐƠN
  // ====================================================

  return (
    <Link
      className="rst-impact-row"

      to={`/staff/reservations/${id}`}

      target="_blank"

      rel="noopener"
    >
      <strong>
        Đơn #{id}
      </strong>

      <span>
        {detail}
      </span>
    </Link>
  );
}


// ======================================================
// PROPS
// ======================================================

interface ImpactDialogProps {
  ids: number[];
  message: string;
}


// ======================================================
// COMPONENT MODAL ĐƠN BỊ ẢNH HƯỞNG
// ======================================================

export function ImpactDialog({
  ids,
  message,
}: ImpactDialogProps) {
  const [open, setOpen] = useState(true);

  const [page, setPage] = useState(0);

  // Mỗi trang hiển thị tối đa 5 đơn.
  const pageSize = 5;

  const totalPages = Math.ceil(
    ids.length / pageSize,
  );

  const visibleIds = ids.slice(
    page * pageSize,
    page * pageSize + pageSize,
  );

  const close = () => {
    setOpen(false);
  };


  // ====================================================
  // GIAO DIỆN
  // ====================================================

  return (
    <>
      {/* CHO PHÉP XEM LẠI DANH SÁCH */}
      <Button
        className="rst-review"

        variant="outline"

        onClick={() => {
          setOpen(true);
        }}
      >
        Xem lại {ids.length} đơn cần xử lý
      </Button>


      {/* MODAL CẢNH BÁO */}
      {open && (
        <AppFeedbackModal
          open

          title={
            ids.length + " đơn cần xử lý"
          }

          className="rst-dialog"

          severity="warning"

          onClose={close}

          onPrimaryAction={close}

          showSecondaryButton={false}

          showCloseButton={false}

          primaryButtonLabel="Đã hiểu"
        >
          <div className="rst-stack">

            {/* THÔNG BÁO THAY ĐỔI */}
            <div className="rst-warning">

              <TriangleAlert size={20} />

              {message}

            </div>


            {/* DANH SÁCH ĐƠN */}
            <div>
              {visibleIds.map(id => (
                <ReservationLine
                  key={id}
                  id={id}
                />
              ))}
            </div>


            {/* PHÂN TRANG */}
            {ids.length > pageSize && (
              <div className="rst-between">

                <Button
                  type="button"

                  variant="outline"

                  disabled={page === 0}

                  onClick={() => {
                    setPage(page - 1);
                  }}
                >
                  Trước
                </Button>


                <span>
                  {page + 1} / {totalPages}
                </span>


                <Button
                  type="button"

                  variant="outline"

                  disabled={
                    (page + 1) * pageSize >= ids.length
                  }

                  onClick={() => {
                    setPage(page + 1);
                  }}
                >
                  Sau
                </Button>

              </div>
            )}


            {/* HƯỚNG DẪN XỬ LÝ */}
            <p>
              Các đơn vẫn được giữ. Nhân viên cần
              liên hệ khách để đổi lịch hoặc hủy
              theo yêu cầu.
            </p>

          </div>
        </AppFeedbackModal>
      )}
    </>
  );
}