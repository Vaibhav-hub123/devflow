const User = require("../models/User");
const Session = require("../models/Session");

const {
  hashPassword,
  generateRefreshToken,
  hashRefreshToken,
  generateAccessToken,
} = require("../utils/auth");

async function registerUser(name, email, password) {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    const error = new Error("User already exist");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await hashPassword(password);

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
  });

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken();
  const tokenHash = hashRefreshToken(refreshToken);

  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const session = await Session.create({
    user: user._id,
    tokenHash,
    expiresAt,
  });
  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  return {
    user:safeUser,
    accessToken,
    refreshToken,
  };
}

module.exports = registerUser