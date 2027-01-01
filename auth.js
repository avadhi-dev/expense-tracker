const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const router = express.Router();

const User = mongoose.model("User", {
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

function createToken(user) {
  return jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ message: "Enter name, email and a password of 6+ characters" });
  }

  const cleanEmail = String(email).trim().toLowerCase();

  if (await User.findOne({ email: cleanEmail })) {
    return res.status(400).json({ message: "Email already registered" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email: cleanEmail, password: hashed });

  res.json({ token: createToken(user), name: user.name });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = String(email || "").trim().toLowerCase();

  const user = await User.findOne({ email: cleanEmail });

  if (!user || !(await bcrypt.compare(String(password || ""), user.password))) {
    return res.status(400).json({ message: "Wrong email or password" });
  }

  res.json({ token: createToken(user), name: user.name });
});

router.get("/profile", async (req, res) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.replace("Bearer ", "");
    const { userId } = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(userId).select("name email");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ name: user.name, email: user.email });
  } catch (err) {
    res.status(401).json({ message: "Please login again" });
  }
});

module.exports = router;