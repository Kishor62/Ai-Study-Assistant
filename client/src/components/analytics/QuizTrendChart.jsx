import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartEmpty from "./ChartEmpty";
import { useIsDark } from "../../hooks/useIsDark";
import { axisTickProps, getChartTheme } from "../../utils/chartTheme";

/** "2026-03-12" → "12 Mar" (UTC shift से बचने के लिए खुद parse) */
function shortDateLabel(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export default function QuizTrendChart({ data }) {
  const isDark = useIsDark();
  const theme = getChartTheme(isDark);

  if (data.length === 0) {
    return (
      <ChartEmpty
        message="No quiz scores yet. Each attempt adds a point to this line."
        actionLabel="Take a quiz"
        to="/quiz"
      />
    );
  }

  const chartData = data.map((point) => ({
    ...point,
    label: shortDateLabel(point.date),
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={chartData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
        <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="label"
          {...axisTickProps(theme)}
          interval={data.length > 8 ? Math.ceil(data.length / 8) : 0}
          minTickGap={4}
        />
        <YAxis
          {...axisTickProps(theme)}
          width={44}
          domain={[0, 100]}
          ticks={[0, 25, 50, 75, 100]}
          tickFormatter={(value) => `${value}%`}
        />
        <Tooltip
          contentStyle={theme.tooltip}
          labelStyle={{ color: theme.axis }}
          cursor={{ stroke: theme.axis, strokeDasharray: "3 3" }}
          formatter={(value, _name, item) => {
            const difficulty = item?.payload?.difficulty;
            return [`${value}%`, difficulty ? `Score · ${difficulty}` : "Score"];
          }}
        />
        <Line
          type="monotone"
          dataKey="percent"
          name="Score"
          stroke={theme.line}
          strokeWidth={2}
          dot={{ r: 3, fill: theme.line, strokeWidth: 0 }}
          activeDot={{ r: 5, fill: theme.line, strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
