const express = require("express");
const crypto = require("crypto");
const Group = require("./Group"); // "./models/Group" if in models

const router = express.Router();

// my groups
router.get("/", async (req, res) => {
  const groups = await Group.find({ members: req.userId })
    .populate("members", "name");
  res.json(groups);
});

// create group
router.post("/", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  if (!name) return res.status(400).json({ message: "Enter group name" });

  const group = await Group.create({
    name,
    inviteCode: crypto.randomBytes(3).toString("hex").toUpperCase(),
    members: [req.userId]
  });
  res.json(group);
});

// join group
router.post("/join", async (req, res) => {
  const code = String(req.body?.code || "").trim().toUpperCase();
  const group = await Group.findOneAndUpdate(
    { inviteCode: code },
    { $addToSet: { members: req.userId } },
    { new: true }
  );
  if (!group) return res.status(404).json({ message: "Wrong code" });
  res.json(group);
});

// add shared expense
router.post("/:id/expenses", async (req, res) => {
  const title = String(req.body?.title || "").trim();
  const amount = Number(req.body?.amount);
  if (!title || !(amount >= 1))
    return res.status(400).json({ message: "Enter title and amount" });

  const group = await Group.findOne({ _id: req.params.id, members: req.userId });
  if (!group) return res.status(404).json({ message: "Group not found" });

  group.expenses.push({ title, amount, paidBy: req.userId, splitBetween: group.members });
  await group.save();
  res.json(group);
});

// settle up
router.post("/:id/settle", async (req, res) => {
  const { from, to } = req.body;
  const amount = Number(req.body.amount);
  const group = await Group.findOne({ _id: req.params.id, members: req.userId });
  if (!group) return res.status(404).json({ message: "Group not found" });

  const ids = group.members.map(String);
  const mine = [from, to].includes(String(req.userId));
  if (!ids.includes(from) || !ids.includes(to) || from === to || !mine || !(amount > 0))
    return res.status(400).json({ message: "Only the payer or receiver can settle this" });

  group.expenses.push({ title: "Settlement", amount, paidBy: from, splitBetween: [to], settlement: true });
  await group.save();
  res.json(group);
});

module.exports = router;