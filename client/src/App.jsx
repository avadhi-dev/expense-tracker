import Insights from "./Insights";
import Profile from "./Profile";
import Groups from "./Groups";
import Reports from "./Reports";
import { useState, useEffect } from 'react'
import './App.css'
import CategoryChart from "./CategoryChart";

const icons = {
  Food: '🍔', Grocery: '🛒', Travel: '🚌', Shopping: '🛍️', Study: '📚',
  Entertainment: '🎬', Healthcare: '💊', 'Personal Care': '🧴', 
  Bills: '💡', Rent: '🏠', Recharge: '📱', Fitness: '🏋️', Gifts: '🎁',
  Other: '📦'
}
const empty = { title: '', amount: '', category: 'Food' }

const monthKey = (d) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`
}

function authFetch(url, options = {}) {
  const headers = { ...options.headers, Authorization: `Bearer ${localStorage.getItem('token')}` }
  return fetch(url, { ...options, headers }).then((r) => {
    if (r.status === 401) {
      localStorage.removeItem('token')
      window.location.reload()
    }
    return r
  })
}

function App() {
  const [expenses, setExpenses] = useState([])
  const [budget, setBudget] = useState(0)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [month, setMonth] = useState(monthKey(new Date()))
  const [page, setPage] = useState(window.location.hash);

  useEffect(() => {
  const change = () => setPage(window.location.hash);
  window.addEventListener("hashchange", change);
  return () => window.removeEventListener("hashchange", change);
}, []);

  useEffect(() => {
    authFetch('/expenses').then((r) => r.json()).then(setExpenses).catch(console.log)
    authFetch('/budget').then((r) => r.json()).then((d) => setBudget(d.amount)).catch(console.log)
  }, [])

  async function send(url, method, body) {
    const res = await authFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    return res.json()
  }

  async function saveExpense(e) {
    e.preventDefault()
    const url = editId ? `/expenses/${editId}` : '/expenses'
    const data = await send(url, editId ? 'PUT' : 'POST', { ...form, amount: Number(form.amount) })
    setExpenses(data)
    setForm(empty)
    setEditId(null)
  }

  async function deleteExpense(id) {
    setExpenses(await send(`/expenses/${id}`, 'DELETE'))
  }

  function startEdit(e) {
    setEditId(e._id)
    setForm({ title: e.title, amount: e.amount, category: e.category || 'Other' })
  }

  async function changeBudget() {
    const amount = Number(window.prompt('New monthly budget:', budget))
    if (amount > 0) setBudget((await send('/budget', 'PUT', { amount })).amount)
  }

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const year = new Date().getFullYear()
  const allMonths = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`)
  const months = [...new Set([...allMonths, ...expenses.map((e) => monthKey(e.date))])].sort()
  const monthExpenses = expenses.filter((e) => monthKey(e.date) === month)
  const spent = monthExpenses.reduce((sum, e) => sum + e.amount, 0)
  const left = budget - spent
  const today = new Date()
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const safe = month === monthKey(today) ? Math.max(0, Math.round(left / (lastDay - today.getDate() + 1))) : 0
  const used = budget ? Math.round((spent / budget) * 100) : 0

  const shown = monthExpenses.filter((e) =>
    (e.title || '').toLowerCase().includes(search.toLowerCase()) &&
    (filter === 'All' || e.category === filter))

  const options = Object.keys(icons).map((c) => <option key={c}>{c}</option>)
  
  const nav = (
  <nav className="nav">
    <a href="#">Dashboard</a>
    <a href="#groups">Groups</a>
    <a href="#report">Reports</a>
    <a href="#profile">Profile</a>
  </nav>
);

if (page === "#report") {
  return (
  <div>
    {nav}
    <Reports expenses={expenses} />
    <Insights authFetch={authFetch} />
  </div>
);
}
if (page === "#groups") {
  return <div>{nav}<Groups authFetch={authFetch} /></div>;
}
if (page === "#profile") {
  return <div className="app">{nav}<Profile authFetch={authFetch} expenses={monthExpenses} budget={budget} /></div>;
}

  return (
    <div className="app">
    {nav}
    
      <h1>Expense Tracker</h1>
      <p>
        <select value={month} onChange={(e) => setMonth(e.target.value)}>
          {months.map((m) => (
            <option key={m} value={m}>
              {new Date(m + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </option>
          ))}
        </select>
      </p>

      <div className="cards statsˀ">
        <div className="card click" onClick={changeBudget}>Monthly budget<h2>Rs.{budget}</h2></div>
        <div className="card">Spent<h2>Rs.{spent}</h2></div>
        <div className="card main">Money left<h2>Rs.{left}</h2></div>
        <div className="card">Safe to spend today<h2>Rs.{safe}</h2></div>
      </div>

      <div className="card progress">
        Budget used: {used}% (Rs.{spent} of Rs.{budget})
        <div className="bar"><div style={{ width: `${Math.min(used, 100)}%` }} /></div>
      </div>

      <div className="card">
        <h2>Spending by category</h2>
        <CategoryChart expenses={monthExpenses} />
      </div>

      <div className="controls">
        <form onSubmit={saveExpense}>
          <input placeholder="Expense title" value={form.title} onChange={change('title')} required />
          <input type="number" placeholder="Amount" min="1" value={form.amount} onChange={change('amount')} required />
          <select value={form.category} onChange={change('category')}>{options}</select>
          <button>{editId ? 'Update' : 'Add'}</button>
        </form>
        <input placeholder="Search expenses" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All categories</option>
          {options}
        </select>
      </div>

      <ul>
        {shown.map((e) => (
          <li key={e._id}>
            <span>
              {icons[e.category] || '📦'} {e.title} ({e.category}) - Rs.{e.amount} - {new Date(e.date).toLocaleDateString('en-GB')}
            </span>
            <span>
              <button className="edit" onClick={() => startEdit(e)}>Edit</button>
              <button className="del" onClick={() => deleteExpense(e._id)}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App