import { useState } from "react";

export default function Reports({ expenses: all }) {
  const now = new Date();
  const [month, setMonth] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  );
  const list = all.filter(e => {
  const d = new Date(e.date);
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  return key === month;
});

  const picker = (
    <input type="month" value={month} onChange={e => setMonth(e.target.value)} />
  );

  if (list.length === 0)
    return (
      <div className="card reports">
        {picker}
        <p>No expenses for this month.</p>
      </div>
    );

  const total = list.reduce((sum, e) => sum + Number(e.amount), 0);
  const days = new Set(list.map(e => e.date.slice(0, 10))).size;
  const highest = list.reduce((a, b) => Number(b.amount) > Number(a.amount) ? b : a);

  const byCategory = {};
  list.forEach(e => {
    byCategory[e.category] = (byCategory[e.category] || 0) + Number(e.amount);
  });
  const rows = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);

  function downloadCSV() {
    const lines = [["Date", "Title", "Category", "Amount"],
      ...list.map(e => [e.date.slice(0, 10), e.title, e.category, e.amount])];
    const csv = lines
      .map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = `report-${month}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }
{picker}
  return (
    <div className="card reports">
      <h2>Report for {month}</h2>
        {picker}
      <p>Total spent: ₹{total}</p>
      <p>Number of expenses: {list.length}</p>
      <p>Average per spending day: ₹{Math.round(total / days)}</p>
      <p>Highest: {highest.title} (₹{highest.amount})</p>

      <h3>By category</h3>
      {rows.map(([name, amount]) => (
        <p key={name}>
          {name}: ₹{amount} ({Math.round((amount / total) * 100)}%)
        </p>
      ))}

      <button onClick={downloadCSV}>Download CSV</button>
    </div>
  );
}