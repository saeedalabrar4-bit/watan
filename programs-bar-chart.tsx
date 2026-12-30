import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";

const PALETTE = [
  "#444BA8",
  "#C2185B",
  "#00897B",
  "#9575CD",
  "#2E7D4A",
  "#046B96",
  "#026834",
  "#7A8323",
  "#7B1FA2",
];

export function ProgramsBarChart(props: any) {
  const raw: any[] =
    props?.data ??
    props?.rows ??
    props?.dimensions ??
    props?.items ??
    [];

  const chartData = Array.isArray(raw)
    ? raw.map((item: any, idx: number) => ({
        name:
          item?.short ??
          item?.name ??
          item?.label ??
          item?.title ??
          `بُعد ${idx + 1}`,
        value: Number(
          item?.programs ??
            item?.count ??
            item?.value ??
            item?.score ??
            item?.total ??
            0
        ),
        color: item?.color ?? PALETTE[idx % PALETTE.length],
      }))
    : [];

  if (chartData.length === 0) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: 280, direction: "ltr" }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 12, right: 16, left: 0, bottom: 12 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="value" radius={[6, 6, 0, 0]}>
            {chartData.map((entry, idx) => (
              <Cell key={`cell-${idx}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ProgramsBarChart
