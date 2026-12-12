/**
 * Recharts को inline colours चाहिए (Tailwind classes काम नहीं करतीं),
 * इसलिए light/dark के लिए एक ही जगह palette.
 */
export function getChartTheme(isDark) {
  return {
    grid: isDark ? "#334155" : "#e2e8f0",
    axis: isDark ? "#94a3b8" : "#64748b",
    bar: isDark ? "#818cf8" : "#6366f1",
    barAlt: isDark ? "#38bdf8" : "#0ea5e9",
    line: isDark ? "#818cf8" : "#4f46e5",
    cursor: isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(148, 163, 184, 0.18)",
    tooltip: {
      backgroundColor: isDark ? "#0f172a" : "#ffffff",
      border: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`,
      borderRadius: 12,
      color: isDark ? "#e2e8f0" : "#0f172a",
      fontSize: 12,
      padding: "8px 12px",
    },
  };
}

/** हर chart में एक जैसी axis styling */
export function axisTickProps(theme, extra = {}) {
  return {
    tick: { fill: theme.axis, fontSize: 11 },
    tickLine: false,
    axisLine: false,
    stroke: theme.axis,
    ...extra,
  };
}
