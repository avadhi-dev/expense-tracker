import { useState, useEffect } from "react";

function settle(g) {
  const net = {};
  g.members.forEach((m) => (net[m._id] = 0));
  g.expenses.forEach((e) => {
    const paise = Math.round(e.amount * 100);
    const n = e.splitBetween.length;
    net[e.paidBy] += paise;
    e.splitBetween.forEach((id, i) => {
      net[id] -= Math.floor(paise / n) + (i < paise % n ? 1 : 0);
    });
  });

  const list = g.members.map((m) => ({ m, amt: net[m._id] }));
  const owes = list.filter((p) => p.amt < 0);
  const gets = list.filter((p) => p.amt > 0);
  const result = [];
  let i = 0, j = 0;
  while (i < owes.length && j < gets.length) {
    const pay = Math.min(-owes[i].amt, gets[j].amt);
    result.push({ from: owes[i].m, to: gets[j].m, amt: pay / 100 });
    owes[i].amt += pay;
    gets[j].amt -= pay;
    if (owes[i].amt === 0) i++;
    if (gets[j].amt === 0) j++;
  }
  return result;
}

function AddExpense({ groupId, send }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");

  return (
    <div>
      <input placeholder="What for?" value={title}
        onChange={(e) => setTitle(e.target.value)} />
      <input type="number" placeholder="Amount you paid" value={amount}
        onChange={(e) => setAmount(e.target.value)} />
      <button onClick={() => {
        send(`/groups/${groupId}/expenses`, { title, amount });
        setTitle("");
        setAmount("");
      }}>Add</button>
    </div>
  );
}

function Groups({ authFetch }) {
  const [groups, setGroups] = useState([]);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  const load = () =>
    authFetch("/groups").then((r) => r.json()).then(setGroups);

  useEffect(() => { load(); }, []);

  async function send(url, body) {
    const res = await authFetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message);
    setName("");
    setCode("");
    load();
  }

  return (
    <div className="app">
      <h1>My Groups</h1>

      <div className="card">
        <input placeholder="Group name" value={name}
          onChange={(e) => setName(e.target.value)} />
        <button onClick={() => send("/groups", { name })}>Create</button>
      </div>

      <div className="card">
        <input placeholder="Invite code" value={code}
          onChange={(e) => setCode(e.target.value)} />
        <button onClick={() => send("/groups/join", { code })}>Join</button>
      </div>

      {groups.map((g) => (
        <div className="card" key={g._id}>
          <h2>{g.name}</h2>
          <p>Code: <b>{g.inviteCode}</b></p>
          <p>Members: {g.members.map((m) => m.name).join(", ")}</p>
          <AddExpense groupId={g._id} send={send} />
          {g.expenses.map((e) => {
            const who = (id) => g.members.find((m) => m._id === id)?.name;
            return (
              <p key={e._id}>
                {e.settlement
                  ? `${who(e.paidBy)} paid ${who(e.splitBetween[0])} Rs.${e.amount}`
                  : `${e.title}: Rs.${e.amount} paid by ${who(e.paidBy)}`}
              </p>
            );
          })}
          {settle(g).map((s) => (
            <p key={s.from._id + s.to._id}>
              <b>{s.from.name} pays {s.to.name} Rs.{s.amt}</b>{" "}
              <button onClick={() => window.confirm("Payment done?") &&
                send(`/groups/${g._id}/settle`, { from: s.from._id, to: s.to._id, amount: s.amt })}>
                Settle up
              </button>
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}

export default Groups;