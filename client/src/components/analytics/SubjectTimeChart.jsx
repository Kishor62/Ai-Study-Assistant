import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartEmpty from "./ChartEmpty";
import { useIsDark } from "../../hooks/useIsDark";
import { axisTickProps, getChartTheme } from "../../utils/chartTheme";

export default function SubjectTimeChart({ data }) {
  const isDark = useIsDark();
  const theme = getChartTheme(isDark);

  if (data.length === 0) {
    return (
      <ChartEmpty
        message="No subject-wise study time yet. Log sessions with a subject to fill this chart."
        actionLabel="Log a study session on the Dashboard"
        to="/"
      />
    );
  }

  // ज़्यादा subjects हों तो chart ऊँचा हो जाए, वरना bars घुट जाते हैं
  const height = Math.max(220, data.length * 44);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 8, right: 16, left: 4, bottom: 0 }}
      >
        <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" {...axisTickProps(theme)} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="subject"
          width={100}
          {...axisTickProps(theme)}
          tickFormatter={(value) =>
            value.length > 14 ? `${value.slice(0, 13)}…` : value
          }
        />
        <Tooltip
          contentStyle={theme.tooltip}
          labelStyle={{ color: theme.axis }}
          cursor={{ fill: theme.cursor }}
          formatter={(value) => [`${value} min`, "Study time"]}
        />
        <Bar
          dataKey="minutes"
          name="Study time"
          fill={theme.barAlt}
          radius={[0, 6, 6, 0]}
          maxBarSize={28}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
