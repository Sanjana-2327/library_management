import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = Router();

function sign(u) {
  return jwt.sign(
    { id: u._id, role: u.role, name: u.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Basic input validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const user = await User.create({ name, email, password, role });

    return res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token: sign(user)
    });
  } catch (e) {
    console.error("❌ Registration Error:", e);

    // Handle Mongoose validation errors nicely (like short password)
    if (e.name === "ValidationError") {
      const errors = Object.values(e.errors).map(err => err.message);
      return res.status(400).json({ message: "Validation failed", errors });
    }

    return res.status(500).json({
      message: "Registration failed",
      error: process.env.NODE_ENV === "development" ? e.message : undefined,
      stack: process.env.NODE_ENV === "development" ? e.stack : undefined
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const ok = await user.comparePassword(password);
    if (!ok) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    return res.json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token: sign(user)
    });
  } catch (e) {
    console.error("❌ Login Error:", e);
    return res.status(500).json({
      message: "Login failed",
      error: process.env.NODE_ENV === "development" ? e.message : undefined,
      stack: process.env.NODE_ENV === "development" ? e.stack : undefined
    });
  }
});

export default router;
