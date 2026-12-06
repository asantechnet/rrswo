import { useEffect, useState } from "react";
import { listPublicServices } from "./servicesApi";

export default function useServices(locale) {
  const [state, setState] = useState({ loading: true, error: false, data: [] });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => { if (!controller.signal.aborted) setState({ loading: true, error: false, data: [] }); });
    listPublicServices(locale, controller.signal).then((data) => {
      if (!controller.signal.aborted) setState({ loading: false, error: false, data });
    }).catch(() => {
      if (!controller.signal.aborted) setState({ loading: false, error: true, data: [] });
    });
    return () => controller.abort();
  }, [locale, attempt]);
  return { ...state, retry: () => setAttempt((value) => value + 1) };
}
