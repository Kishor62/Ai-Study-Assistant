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

export default function StudyTimeChart({ data, range }) {
  const isDark = useIsDark();
  const theme = getChartTheme(isDark);
  const totalMinutes = data.reduce((sum, day) => sum + day.minutes, 0);

  if (totalMinutes === 0) {
    return (
      <ChartEmpty
        message={`No study time logged in the last ${range} days.`}
        actionLabel="Log a study session on the Dashboard"
        to="/"
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="label"
          {...axisTickProps(theme)}
          interval={range === 30 ? 4 : 0}
          minTickGap={4}
        />
        <YAxis {...axisTickProps(theme)} width={44} allowDecimals={false} />
        <Tooltip
          contentStyle={theme.tooltip}
          labelStyle={{ color: theme.axis }}
          cursor={{ fill: theme.cursor }}
          formatter={(value) => [`${value} min`, "Study time"]}
        />
        <Bar dataKey="minutes" name="Study time" fill={theme.bar} radius={[6, 6, 0, 0]} maxBarSize={44} />
      </BarChart>
    </ResponsiveContainer>
  );
}
