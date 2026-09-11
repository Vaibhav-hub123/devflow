require('dotenv').config();

const connectDB = require('./config/database')
const registerUser = require('./services/authService')

const test = async () => {
  await connectDB();

  const result = await registerUser(
    'DevFlow Test',
    'devflow.test.001@example.com',
    'TestPassword123!'
  );

  console.log(result);
  
  process.exit(0); // cleanly close the script once done
};

test();