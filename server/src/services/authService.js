const User = require("../models/User");
const Session = require("../models/Session");

const {
  hashPassword,
  generateRefreshToken,
  comparePassword,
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

  const accessToken = generateAccessToken(user._id);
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
    user: safeUser,
    accessToken,
    refreshToken,
  };
}

async function loginUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (!existingUser) {
    const error = new Error("invalid Email or Password");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await comparePassword(password, existingUser.password);
  if (!isPasswordValid) {
    const error = new Error("Wrong password!");
    error.statusCode = 401;
    throw error;
  }

  const accessToken = generateAccessToken(existingUser._id);
  const refreshToken = generateRefreshToken();
  const tokenHash = hashRefreshToken(refreshToken);

  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const session = await Session.create({
    user : existingUser._id,
    tokenHash : tokenHash,
    expiresAt : expiresAt
  });

  const safeUser = {
    id: existingUser._id,
    name: existingUser.name,
    email: existingUser.email,
    avatar: existingUser.avatar,
    createdAt: existingUser.createdAt,
    updatedAt: existingUser.updatedAt,
  };

  return {
    user: safeUser,
    accessToken,
    refreshToken,
  };
}


async function refreshAccessToken(refreshToken){
  if(!refreshToken){
    const error = new Error("Refresh token is required");
    error.statusCode = 400;
    throw error;
  }
  const tokenHash = hashRefreshToken(refreshToken);
  const newRefreshToken = generateRefreshToken();
  const newTokenHash = hashRefreshToken(newRefreshToken);
  const session = await Session.findOneAndUpdate(
    {
      tokenHash: tokenHash,
      revokedAt:null,
      expiresAt: { $gt: new Date() }
    },
    {
      $set:{
        tokenHash: newTokenHash,
        lastusedAt: new Date()  
      }
    },
    {
      new:true
    }
  );
  if(!session){
    const error = new Error("Invalid or expired refresh token");
    error.statusCode = 401;
    throw error;
  }
  const newAccessToken = generateAccessToken(session.user);

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    expiresAt: session.expiresAt
  };
}

const getUserById = async (userId) => {
  const user = await User.findById(userId).select('-password -__v');
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }
  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    bio: user.bio,
    avatar: user.avatar,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
  return safeUser;  
};

const logoutUser = async (refreshToken) => {
  if(!refreshToken){
    return;
  }
  const tokenHash = hashRefreshToken(refreshToken);
  await Session.findOneAndUpdate(
    {
      tokenHash:tokenHash,revokedAt: null
    },
    {
      $set:{
        revokedAt: new Date()
      }
    }
  );
}; 


module.exports = {registerUser,loginUser,refreshAccessToken,getUserById,logoutUser};
