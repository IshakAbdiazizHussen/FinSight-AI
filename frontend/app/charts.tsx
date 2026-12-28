"use client";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  Tooltip,
  CartesianGrid,
  YAxis,
  XAxis,
} from "recharts";
const points = [
  40, 54, 40, 70, 58, 78, 63, 98, 68, 80, 59, 90, 75, 120, 88, 102, 85, 130,
  100, 116, 135,
].map((value, i) => ({ day: i + 1, value }));
const monthly = [40, 65, 48, 80, 60, 92, 75].map((expense, i) => ({
  month: ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"][i],
  expense,
  revenue: [60, 71, 67, 103, 94, 105, 110][i],
}));
const style = {
  background: "var(--label)",
  border: "1px solid var(--edge)",
  borderRadius: 10,
  color: "var(--ink)",
};
export function Trend({
  bars = false,
  report = false,
}: {
  bars?: boolean;
  report?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={
        report
          ? "Revenue and expenses in thousands of USD"
          : bars
            ? "Monthly expense trend"
            : "Illustrative daily trend"
      }
      style={{
        height: report ? "15rem" : bars ? "8.5rem" : "11.6rem",
        marginTop: bars ? 0 : "1.1rem",
      }}
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        minWidth={0}
        initialDimension={{ width: 320, height: 140 }}
      >
        {bars || report ? (
          <BarChart
            data={monthly}
            margin={{ top: 0, left: 0, right: 0, bottom: 0 }}
            barCategoryGap="6%"
          >
            {report && (
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
            )}
            {report && (
              <Bar
                dataKey="revenue"
                fill="var(--accent)"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            )}
            <Bar
              dataKey="expense"
              fill="#70a397"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
            <Tooltip
              cursor={false}
              labelFormatter={(_, items) => items[0]?.payload.month}
              contentStyle={style}
              itemStyle={{ color: "inherit" }}
            />
          </BarChart>
        ) : (
          <LineChart
            data={points}
            margin={{ top: 0, left: 0, right: 0, bottom: 0 }}
          >
            <YAxis hide domain={[0, 150]} ticks={[40, 80, 120]} />
            <CartesianGrid
              vertical={false}
              stroke="var(--edge)"
              syncWithTicks
            />
            <Tooltip
              contentStyle={style}
              labelFormatter={(i) => "Day " + (Number(i) + 1)}
              itemStyle={{ color: "inherit" }}
            />
            <Line
              dataKey="value"
              name="Trend index"
              stroke="var(--accent)"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
export function Mix({ assets = false }: { assets?: boolean }) {
  const values = assets
    ? ["Cash · 85%", "Receivables · 15%"]
    : ["Operations · 65%", "Supplies · 20%", "Other · 15%"];
  return (
    <div className="mix row">
      <div
        style={{
          background: assets
            ? "conic-gradient(#39836b 85%,#e7ca77 0)"
            : "conic-gradient(#39836b 65%,#e7ca77 0 85%,#9bcdbd 0)",
        }}
      >
        <span>100%</span>
      </div>
      <section>
        {values.map((x, i) => (
          <div key={x}>
            <i style={{ background: ["#39836b", "#e7ca77", "#9bcdbd"][i] }} />
            {x}
          </div>
        ))}
      </section>
    </div>
  );
}
