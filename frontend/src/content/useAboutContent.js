import { useEffect, useState } from "react";
import { getAboutSettings } from "./aboutApi";

export default function useAboutContent() {
  const [state, setState] = useState({ status: "loading", data: null });
  useEffect(() => {
    let active = true;
    getAboutSettings().then((data) => {
      if (active) setState({ status: "ready", data });
    }).catch(() => {
      if (active) setState({ status: "error", data: null });
    });
    return () => { active = false; };
  }, []);
  return state;
}
