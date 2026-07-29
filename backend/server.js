require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth.routes');
const employeeRoutes = require('./routes/employee.routes');

const app = express();

// --- Core middleware ---
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    // Allow both hostnames since Live Server (or Windows) may serve the frontend
    // from either one — they must match exactly or the browser blocks the request.
    origin: ['http://127.0.0.1:5500', 'http://localhost:5500'],
    credentials: true // required so the browser sends/receives the httpOnly cookie
}));

// --- Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);

app.get('/', (req, res) => {
    res.send('Employee Management API is running.');
});

// --- Fallback error handler ---
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong on the server.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
