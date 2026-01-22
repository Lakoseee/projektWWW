const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Auth = require("../models/auth.model");

function me(req, res) {
  res.json({ user: req.user });
}

function logout(req, res) {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
}

async function register(req, res) {
  const { email, password, display_name } = req.body;

  if (!email || !password || !display_name) {
    return res.status(400).json({
      error: { message: "Email, password and nickname are required" },
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      error: { message: "Password must be at least 6 characters long" },
    });
  }

  const exists = await Auth.existsByEmail(email);
  if (exists) {
    return res.status(409).json({
      error: { message: "User with this email already exists" },
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await Auth.createUser({ email, passwordHash, display_name });

  res.status(201).json({ message: "User registered successfully" });
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: { message: "Email and password are required" } });
  }

  const user = await Auth.findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: { message: "Invalid email or password" } });
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    return res.status(401).json({ error: { message: "Invalid email or password" } });
  }

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
  });

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      role: user.role,
    },
  });
}

module.exports = { me, logout, register, login };
