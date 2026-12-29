const bcrypt = require('bcryptjs')
const crypto = require('crypto');
const jwt = require('jsonwebtoken');


const salt_rounds = 10;

const hashPassword = async(password) =>{
    const salt = await bcrypt.genSalt(salt_rounds);
    const hash = await bcrypt.hash(password ,salt );
    return hash;
}

const comparePassword = async (plainPassword, hashedPassword) => {
  const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
  return isMatch;
};

const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex');
};

const hashRefreshToken = (refreshToken) => {
  const tokenHash = crypto
    .createHash('sha256')
    .update(refreshToken)
    .digest('hex');
  return tokenHash;
};

const generateAccessToken = (userId) => {
  const payload = {
    userId: userId.toString(),
  };

  const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });

  return accessToken;
};


module.exports = {
   hashPassword,
   comparePassword,
   generateRefreshToken,
   hashRefreshToken,
   generateAccessToken
};