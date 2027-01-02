require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const path = require("path");
app.use(express.static(path.join(__dirname, "client/dist")));
app.use(require("./auth"));

function checkLogin(req, res, next) {
  try {
    const token = req.headers.authorization.split(" ")[1];
    req.userId = jwt.verify(token, process.env.JWT_SECRET).userId;
    next();
  } catch {
    res.status(401).json({ message: "Please login" });
  }
}

app.use("/groups", checkLogin, require("./groupRoutes"));

const Expense = mongoose.model("Expense", {
  userId: String,
  title: String,
  amount: Number,
  category: String,
  date: { type: Date, default: Date.now }
});

const Budget = mongoose.model("Budget", { userId: String, amount: Number });

const myExpenses = (req) => Expense.find({ userId: req.userId });

app.get("/expenses", checkLogin, async (req, res) => {
  res.json(await myExpenses(req));
});

app.post("/expenses", checkLogin, async (req, res) => {
  await Expense.create({ ...req.body, userId: req.userId });
  res.json(await myExpenses(req));
});

app.put("/expenses/:id", checkLogin, async (req, res) => {
  const { _id, userId, ...data } = req.body;
  await Expense.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, data);
  res.json(await myExpenses(req));
});

app.delete("/expenses/:id", checkLogin, async (req, res) => {
  await Expense.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  res.json(await myExpenses(req));
});

app.get("/budget", checkLogin, async (req, res) => {
  const data = await Budget.findOne({ userId: req.userId });
  res.json({ amount: data ? data.amount : 5000 });
});

app.put("/budget", checkLogin, async (req, res) => {
  await Budget.findOneAndUpdate({ userId: req.userId }, { amount: req.body.amount }, { upsert: true });
  res.json({ amount: req.body.amount });
});

app.get("/insights", checkLogin, async (req, res) => {
  console.log("1. Button request aayi");
  try {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const expenses = await Expense.find({ userId: req.userId, date: { $gte: start } });

    if (expenses.length === 0) {
      return res.json({ tips: "No expenses this month. Please add an expense first." });
    }

    const totals = {};
    expenses.forEach((e) => {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    });

    const data = await Budget.findOne({ userId: req.userId });
    const budget = data ? data.amount : 5000;

    const prompt = `Monthly budget: Rs ${budget}. This month's spending by category: ${JSON.stringify(totals)}. Give 3 short saving tips in simple English.`;

    const models = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash"];

    for (const model of models) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            signal: AbortSignal.timeout(20000),
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": process.env.GEMINI_API_KEY,
            },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        const result = await response.json();
        if (!response.ok) throw new Error(result.error.message);
        return res.json({ tips: result.candidates[0].content.parts[0].text });
      } catch (err) {
        console.log(model, err.message);
      }
    }

    res.status(500).json({ message: "AI is busy. Please try again later." });
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not get tips from AI" });
  }
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
      const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.log(err.message));