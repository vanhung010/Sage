import type { ReactNode } from "react";

import { CircleAlert } from "lucide-react";

import { Button } from "../../../components/ui/Button";

import {
  FeedbackAlert,
} from "../../../components/ui/FeedbackAlert";

import { ImpactDialog } from "./ImpactDialog";

export type Notice = {
  title: string;
  message: string;
  ids?: number[];
};

type SectionProps = {
  tabs: ReactNode;
  action?: ReactNode;
  children: ReactNode;

  error: string;

  retry: () => void;

  notice?: Notice;
};

export function RestaurantSection({
  tabs,
  action,
  error,
  retry,
  children,
  notice,
}: SectionProps) {
  return (
    <>
      <div className="rst-header">
        <div>
          <h1>Nhà hàng</h1>

          <p className="rst-wide">
            Quản lý thông tin công khai và lịch
            hoạt động của Sage.
          </p>
        </div>

        {action}
      </div>

      {tabs}

      {notice && (
        <FeedbackAlert
          variant="success"
          title={notice.title}
          message={notice.message}
        />
      )}

      {notice?.ids?.length ? (
        <ImpactDialog
          key={JSON.stringify(notice)}
          ids={notice.ids}
          message={notice.message}
        />
      ) : null}

      {error ? (
        <div
          className="rst-card rst-empty"
          role="alert"
        >
          <CircleAlert size={32} />

          <h2>Không tải được dữ liệu</h2>

          <p>{error}</p>

          <Button onClick={retry}>
            Thử lại
          </Button>
        </div>
      ) : (
        children || (
          <div
            className="rst-card rst-loading"
            role="status"
            aria-label="Đang tải"
          >
            <div />
            <div />
            <div />
          </div>
        )
      )}
    </>
  );
}