import {
  useEffect,
  useRef,
  useState,
} from "react";

import { messageOf } from "./restaurant";

export function useRestaurantData<T>(
  load: (signal: AbortSignal) => Promise<T>,
) {
  const [value, setValue] = useState<T>();

  const [error, setError] = useState("");

  const [revision, setRevision] = useState(0);

  function retry() {
    setError("");
    setValue(undefined);
    setRevision(v => v + 1);
  }

  useEffect(() => {
    const request = new AbortController();

    load(request.signal)
      .then(data => {
        if (!request.signal.aborted) {
          setValue(data);
        }
      })
      .catch(err => {
        if (!request.signal.aborted) {
          setError(messageOf(err));
        }
      });

    // Hủy request khi chuyển tab hoặc rời trang.
    return () => request.abort();
  }, [load, revision]);

  return {
    value,
    setValue,
    error,
    retry,
  };
}

// Dùng chung cho thêm, sửa và xóa.
export function useSave() {
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const lock = useRef(false);

  async function save(
    action: () => Promise<void>,
    onError?: (err: unknown) => boolean,
  ) {
    // Ngăn người dùng nhấn lưu nhiều lần.
    if (lock.current) return;

    lock.current = true;

    setBusy(true);
    setError("");

    try {
      await action();
    } catch (err) {
      if (!onError?.(err)) {
        setError(messageOf(err));
      }
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }

  return {
    busy,
    error,
    setError,
    save,
  };
}