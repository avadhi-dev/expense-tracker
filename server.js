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


const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const expenses = [
  { title: "Tea", amount: 20 },
  { title: "Auto", amount: 50 },
];

app.get("/expenses", (req, res) => {
  res.json(expenses);
});

app.post("/expenses", (req, res) => {
  expenses.push(req.body);
  res.json(expenses);
});


app.delete("/expenses/:index", (req, res) => {
  expenses.splice(Number(req.params.index), 1);
  res.json(expenses);
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});