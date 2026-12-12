import { useSyncExternalStore } from "react";

function subscribe(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

/**
 * Theme "dark" class <html> पर होती है (useTheme देखें). useSyncExternalStore
 * subscribe के बाद snapshot फिर पढ़ता है, इसलिए पहले render पर भी सही value
 * मिलती है और theme बदलते ही charts फिर से render होते हैं.
 */
export function useIsDark() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
