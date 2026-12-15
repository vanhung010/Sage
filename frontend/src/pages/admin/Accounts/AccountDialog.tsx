import {
  useId,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";

import { CircleX } from "lucide-react";

import {
  AppFeedbackModal,
  type AppFeedbackModalProps,
} from "../../../components/ui/AppFeedbackModal";

import {
  IconButton,
} from "../../../components/ui/IconButton";

// Modal xác nhận và thông báo lỗi.
export function AccountFeedback(
  props: AppFeedbackModalProps,
) {
  return (
    <AppFeedbackModal
      {...props}
      showCloseButton={false}
      className="acc-feedback"
    >
      {!props.loading && (
        <IconButton
          className="acc-feedback-close"
          size="sm"
          aria-label="Đóng"
          icon={<CircleX size={16} />}
          onClick={props.onClose}
        />
      )}
    </AppFeedbackModal>
  );
}

type Props = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  variant?: string;
  busy?: boolean;
};

export function AccountDialog({
  title,
  children,
  onClose,
  variant = "",
  busy,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  const heading = useId();

  useLayoutEffect(() => {
    const dialog = ref.current!;

    // Lưu trạng thái cuộn ban đầu.
    const overflow = document.body.style.overflow;

    // Chặn cuộn trang phía sau modal.
    document.body.style.overflow = "hidden";

    dialog.showModal();

    return () => {
      dialog.close();

      // Khôi phục trạng thái cuộn.
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={heading}
      aria-busy={busy}
      className={`acc-dialog ${variant}`}
      onCancel={(event) => {
        event.preventDefault();

        // Không cho đóng khi đang gọi API ghi dữ liệu.
        if (!busy) {
          onClose();
        }
      }}
    >
      <h2 id={heading}>
        {title}
      </h2>

      {children}
    </dialog>
  );
}