import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import LoadingBar from "react-top-loading-bar";

function isInternalPageNavigation(event) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return false;
  }

  const link = event.target.closest("a[href]");
  if (!link || link.target || link.hasAttribute("download")) return false;

  const destination = new URL(link.href, window.location.href);
  const current = new URL(window.location.href);

  return (
    destination.origin === current.origin &&
    (destination.pathname !== current.pathname ||
      destination.search !== current.search ||
      destination.hash !== current.hash)
  );
}

/**
 * Global navigation feedback for public, dashboard, and authentication routes.
 * The bar reads the shared CSS brand token, so it follows theme updates too.
 */
export default function NavigationProgress({ children }) {
  const loaderRef = useRef(null);
  const navigationStartedRef = useRef(false);
  const previousRouteRef = useRef(null);
  const { pathname, search, hash } = useLocation();
  const route = `${pathname}${search}${hash}`;

  useEffect(() => {
    if (previousRouteRef.current === null) {
      previousRouteRef.current = route;
      return undefined;
    }

    if (previousRouteRef.current === route) return undefined;

    previousRouteRef.current = route;

    // Programmatic navigation (for example language changes) does not emit a
    // link click, so begin feedback here when a click has not already done it.
    if (!navigationStartedRef.current) loaderRef.current?.continuousStart();
    navigationStartedRef.current = false;

    const completionTimer = window.setTimeout(() => {
      loaderRef.current?.complete();
    }, 150);

    return () => window.clearTimeout(completionTimer);
  }, [route]);

  useEffect(() => {
    const cancel = () => { navigationStartedRef.current = false; loaderRef.current?.complete(); };
    window.addEventListener("unsaved-navigation-cancelled", cancel);
    return () => window.removeEventListener("unsaved-navigation-cancelled", cancel);
  }, []);

  const startNavigation = (event) => {
    if (!isInternalPageNavigation(event)) return;

    navigationStartedRef.current = true;
    loaderRef.current?.continuousStart();
  };

  return (
    <>
      <LoadingBar
        ref={loaderRef}
        color="var(--brand-primary)"
        height={3}
        shadow
        shadowStyle={{ boxShadow: "0 0 10px var(--brand-primary)" }}
      />
      <div onClickCapture={startNavigation}>{children}</div>
    </>
  );
}
