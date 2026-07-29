const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// POST /api/auth/login
async function login(req, res) {
    const { email, password } = req.body;

    try {
        const [rows] = await pool.query('SELECT * FROM admins WHERE email = ?', [email]);

        if (rows.length === 0) {
            // Deliberately vague: don't reveal whether the email or password was wrong.
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const admin = rows[0];
        const passwordMatches = await bcrypt.compare(password, admin.password_hash);

        if (!passwordMatches) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const token = jwt.sign(
            { id: admin.id, username: admin.username, role: admin.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
        );

        // httpOnly means client-side JS can never read this cookie -> protects against XSS token theft.
        // sameSite 'none' + secure true is required here because your frontend and backend may be
        // served from different hostnames (e.g. 127.0.0.1 vs localhost), which browsers treat as
        // fully different "sites". Browsers treat localhost/127.0.0.1 as a secure context even over
        // plain http, so 'secure: true' still works without real HTTPS in local dev.
        res.cookie('token', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: 60 * 60 * 1000 // 1 hour
        });

        res.status(200).json({
            message: 'Login successful.',
            admin: { id: admin.id, username: admin.username, email: admin.email, role: admin.role }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error during login.' });
    }
}

// POST /api/auth/logout
function logout(req, res) {
    res.clearCookie('token');
    res.status(200).json({ message: 'Logged out successfully.' });
}

// GET /api/auth/me  (used by the frontend to check "am I still logged in?")
function me(req, res) {
    res.status(200).json({ admin: req.admin });
}

module.exports = { login, logout, me };
