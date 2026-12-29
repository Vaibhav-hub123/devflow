const express = require('express')
const router = express.Router();

const {register ,login , refresh , getMe,logout}= require('../controllers/authController');
const authenticate = require('../middleware/authMiddleware');

const {
    loginLimiter,
    registerLimiter,
    refreshLimiter
} = require('../middleware/rateLimiter');

const {
    registerValidator,
    loginValidator
} = require('../validators/authValidators');
const validate = require('../middleware/validate');


router.post('/register',registerLimiter,registerValidator,validate, register);
router.post('/login',loginLimiter,loginValidator,validate,login);
router.post('/refresh',refreshLimiter,refresh);
router.get('/me',authenticate, getMe);
router.post('/logout', logout);
module.exports = router
