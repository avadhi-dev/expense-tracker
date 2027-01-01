import { useState } from "react";

export default function AuthGate({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const path = isSignup ? "signup" : "login";
      const res = await fetch(`/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.message);
      localStorage.setItem("token", data.token);
      setToken(data.token);
    } catch {
      setError("Cannot reach the server");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
  }

  if (token) {
    return (
      <>
        <button onClick={logout}>Logout</button>
        {children}
      </>
    );
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 320, margin: "80px auto", display: "grid", gap: 12 }}>
      <h2>{isSignup ? "Create account" : "Login"}</h2>
      {isSignup && <input name="name" placeholder="Name" value={form.name} onChange={change} />}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} />
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button type="submit">{isSignup ? "Sign up" : "Login"}</button>
      <button type="button" onClick={() => setIsSignup(!isSignup)}>
        {isSignup ? "I already have an account" : "Create a new account"}
      </button>
    </form>
  );
}