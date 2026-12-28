// const expenses = [
//     { title: "Tea", amount: 20},
//     { title: "Auto", amount: 50},
// ];
// let total = 0;
// expenses.forEach((e) => {
//     console.log(e.title + " - Rs." + e.amount);
//     total += e.amount;
// });

// console.log("Total: Rs." + total);

// const express = require("express");
// const app = express();

// const cors = require("cors");
// app.use(cors());

// app.get("/", (req, res) => {
//     res.send("Hello, this is my Expense Tracker server!");

// });

// const expenses = [
//     {title: "Tea", amount: 20},
//     {title: "Auto", amount: 50},
// ];

// app.get("/expenses", (req, res) => {
//     res.json(expenses);
// });

// app.use(express.json());

// app.post("/expenses", (req, res) => {
//     expenses.push(req.body);
//     res.json(expenses);
// });

// app.delete("/expenses/:index", (req, res) =>{
//     const index = Number(req.params.index);
//     expenses.splice(index, 1);
//     res.json(expenses);
// });

// app.listen(3000, () => {
//     console.log("Server running on http://localhost:3000");
// });
// require("dotenv").config();
// const mongoose = require("mongoose");

// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log("MongoDB connected"))
//   .catch((err) => console.log(err.message));

// const express = require("express");
// const cors = require("cors");

// const app = express();
// app.use(cors());
// app.use(express.json());

// const expenses = [
//   { title: "Tea", amount: 20 },
//   { title: "Auto", amount: 50 },
// ];

// app.get("/expenses", (req, res) => {
//   res.json(expenses);
// });

// app.post("/expenses", (req, res) => {
//   expenses.push(req.body);
//   res.json(expenses);
// });


// app.delete("/expenses/:index", (req, res) => {
//   expenses.splice(Number(req.params.index), 1);
//   res.json(expenses);
// });

// app.listen(3000, () => {
//   console.log("Server running on http://localhost:3000");
// });

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

const Expense = mongoose.model("Expense", {
  title: String,
  amount: Number,
  category: String,
  date: { type: Date, default: Date.now }
});

app.get("/expenses", async (req, res) => {
  res.json(await Expense.find());
});

app.post("/expenses", async (req, res) => {
  await Expense.create(req.body);
  res.json(await Expense.find());
});

app.put("/expenses/:id", async (req, res) => {
  await Expense.findByIdAndUpdate(req.params.id, req.body);
  res.json(await Expense.find());
});

app.delete("/expenses/:id", async (req, res) => {
  await Expense.findByIdAndDelete(req.params.id);
  res.json(await Expense.find());
});

const Budget = mongoose.model("Budget", { amount: Number });

app.get("/budget", async (req, res) => {
  const data = await Budget.findOne();
  res.json({ amount: data ? data.amount : 5000 });
});

app.put("/budget", async (req, res) => {
  await Budget.findOneAndUpdate({}, { amount: req.body.amount }, { upsert: true });
  res.json({ amount: req.body.amount });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(3000, () => console.log("Server running on http://localhost:3000"));
  })
  .catch((err) => console.log(err.message));