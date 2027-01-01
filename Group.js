const mongoose = require("mongoose");
const userRef = { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true };

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  inviteCode: { type: String, required: true, unique: true },
  members: [userRef],
  expenses: [
    {
      title: { type: String, required: true },
      amount: { type: Number, required: true, min: 0.01 },
      paidBy: userRef,
      splitBetween: [userRef],
      settlement: Boolean, 
      date: { type: Date, default: Date.now }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model("Group", groupSchema);