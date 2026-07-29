const express = require('express');
const router = express.Router();
const { login, logout, me } = require('../controllers/auth.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { loginValidationRules, handleValidation } = require('../middleware/validate.middleware');

router.post('/login', loginValidationRules, handleValidation, login);
router.post('/logout', logout);
router.get('/me', verifyToken, me);

module.exports = router;
