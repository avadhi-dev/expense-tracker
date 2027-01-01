import { useState } from "react";

function Insights({ authFetch }) {
  const [tips, setTips] = useState("");
  const [loading, setLoading] = useState(false);

  async function getTips() {
    setLoading(true);
    try {
      const res = await authFetch("/insights");
      const data = await res.json();
      setTips(data.tips || data.message);
    } catch {
      setTips("Could not get tips. Check your server.");
    }
    setLoading(false);
  }

  return (
    <div className="card">
      <h2>AI Spending Insights</h2>
      <button onClick={getTips} disabled={loading}>
        {loading ? "Thinking..." : "Get insights"}
      </button>
      <p style={{ whiteSpace: "pre-wrap", textAlign: "left" }}>
  {tips.replaceAll("**", "")}
</p>
    </div>
  );
}

export default Insights;