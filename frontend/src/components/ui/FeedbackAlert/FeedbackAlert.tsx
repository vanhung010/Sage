import { Info, CircleCheck } from "lucide-react";

import "./FeedbackAlert.css";

type Props = {
  variant: "info" | "success";
  title: string;
  message: string;
};

export function FeedbackAlert({
  variant,
  title,
  message,
}: Props) {
  // Chọn icon tương ứng với loại thông báo.
  const Icon = variant === "success"
    ? CircleCheck
    : Info;

  return (
    <div
      className={`sage-alert sage-alert--${variant}`}
      role={variant === "success" ? "status" : "note"}
    >
      <Icon
        className="sage-alert__icon"
        size={20}
        strokeWidth={1.75}
        aria-hidden="true"
      />

      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
    </div>
  );
}