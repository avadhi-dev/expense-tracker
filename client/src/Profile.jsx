import { useEffect, useState } from "react";

const PROFILE_URL = "/profile";

function Profile({ authFetch, expenses, budget }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    authFetch(PROFILE_URL)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setUser)
      .catch(() => setError("Could not load profile"));
  }, []);

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  function logout() {
    localStorage.removeItem("token");
    window.location.hash = "";
    window.location.reload();
  }

  return (
    <div>
      <h2>My Profile</h2>
      {error && <p>{error}</p>}
      {user && (
        <>
          <p>Name: {user.name}</p>
          <p>Email: {user.email}</p>
        </>
      )}
      <p>Expenses this month: {expenses.length}</p>
      <p>Spent this month: ₹{total}</p>
      <p>Monthly budget: ₹{budget}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

export default Profile;