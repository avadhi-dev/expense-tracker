import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7", "#ec4899",
  "#84cc16", "#14b8a6", "#f97316", "#3b82f6", "#78716c", "#eab308", "#9f1239"];

export default function CategoryChart({ expenses }) {
  const totals = {};
  expenses.forEach((e) => {
    totals[e.category] = (totals[e.category] || 0) + Number(e.amount);
  });
  const data = Object.entries(totals).map(([name, value]) => ({ name, value }));

  if (data.length === 0) return <p>No expenses to show yet.</p>;

  return (
    <ResponsiveContainer width="100%" height={360}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" outerRadius={90}
  label={({ percent }) => `${Math.round(percent * 100)}%`}>
        {data.map((item, i) => (
  <Cell key={item.name} fill={COLORS[i % COLORS.length]} />
))}  
        </Pie>
        <Tooltip formatter={(v) => `₹${v}`} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}