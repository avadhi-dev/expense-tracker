require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());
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

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(3000, () => console.log("Server running on port 3000"));
  })
  .catch((err) => console.log(err.message));