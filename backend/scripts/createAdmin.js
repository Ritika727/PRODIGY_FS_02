// Run with: npm run seed
// Creates (or updates) one admin account using values from your .env file,
// so you have a way to log in for the first time.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function seedAdmin() {
    const username = process.env.SEED_ADMIN_USERNAME || 'admin';
    const email = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
    const plainPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';

    try {
        const passwordHash = await bcrypt.hash(plainPassword, 10);

        const [existing] = await pool.query('SELECT id FROM admins WHERE email = ?', [email]);

        if (existing.length > 0) {
            await pool.query('UPDATE admins SET password_hash = ?, username = ?, role = ? WHERE email = ?',
                [passwordHash, username, 'admin', email]);
            console.log(`Existing admin updated: ${email}`);
        } else {
            await pool.query(
                'INSERT INTO admins (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
                [username, email, passwordHash, 'admin']
            );
            console.log(`Admin created: ${email}`);
        }

        console.log(`You can now log in with:\n  email: ${email}\n  password: ${plainPassword}`);
    } catch (err) {
        console.error('Seeding failed:', err.message);
    } finally {
        process.exit();
    }
}

seedAdmin();
