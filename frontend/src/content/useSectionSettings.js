import { useEffect, useState } from "react";
import { getSectionSettings } from "./sectionSettingsApi";

export default function useSectionSettings(section) {
  const [state, setState] = useState({ status: "loading", data: null });
  useEffect(() => {
    let active = true;
    getSectionSettings(section).then((data) => { if (active) setState({ status: "ready", data }); }).catch(() => { if (active) setState({ status: "error", data: null }); });
    return () => { active = false; };
  }, [section]);
  return state;
}
