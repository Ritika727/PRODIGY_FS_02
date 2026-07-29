const pool = require('../config/db');

// GET /api/employees?search=&department_id=&status=
// Supports optional filtering so the admin can search/narrow down the list.
async function getAllEmployees(req, res) {
    try {
        const { search, department_id, status } = req.query;

        let query = `
            SELECT e.id, e.first_name, e.last_name, e.email, e.phone, e.position,
                   e.salary, e.date_of_joining, e.status, d.name AS department_name, e.department_id
            FROM employees e
            LEFT JOIN departments d ON e.department_id = d.id
            WHERE 1 = 1
        `;
        const params = [];

        if (search) {
            query += ` AND (e.first_name LIKE ? OR e.last_name LIKE ? OR e.email LIKE ?)`;
            const term = `%${search}%`;
            params.push(term, term, term);
        }
        if (department_id) {
            query += ` AND e.department_id = ?`;
            params.push(department_id);
        }
        if (status) {
            query += ` AND e.status = ?`;
            params.push(status);
        }

        query += ` ORDER BY e.created_at DESC`;

        const [rows] = await pool.query(query, params);
        res.status(200).json({ employees: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to fetch employees.' });
    }
}

// GET /api/employees/:id
async function getEmployeeById(req, res) {
    try {
        const [rows] = await pool.query(
            `SELECT e.*, d.name AS department_name
             FROM employees e LEFT JOIN departments d ON e.department_id = d.id
             WHERE e.id = ?`,
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Employee not found.' });
        }
        res.status(200).json({ employee: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to fetch employee.' });
    }
}

// POST /api/employees
async function createEmployee(req, res) {
    try {
        const { first_name, last_name, email, phone, department_id, position, salary, date_of_joining, status } = req.body;

        // Extra safety net beyond validation: catch duplicate email cleanly.
        const [existing] = await pool.query('SELECT id FROM employees WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(409).json({ message: 'An employee with this email already exists.' });
        }

        const [result] = await pool.query(
            `INSERT INTO employees (first_name, last_name, email, phone, department_id, position, salary, date_of_joining, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [first_name, last_name, email, phone || null, department_id, position, salary, date_of_joining, status || 'active']
        );

        res.status(201).json({ message: 'Employee created successfully.', employeeId: result.insertId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to create employee.' });
    }
}

// PUT /api/employees/:id
async function updateEmployee(req, res) {
    try {
        const { id } = req.params;
        const { first_name, last_name, email, phone, department_id, position, salary, date_of_joining, status } = req.body;

        const [existing] = await pool.query('SELECT id FROM employees WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Employee not found.' });
        }

        // Make sure the email isn't being changed to one that belongs to a DIFFERENT employee.
        const [emailOwner] = await pool.query('SELECT id FROM employees WHERE email = ? AND id != ?', [email, id]);
        if (emailOwner.length > 0) {
            return res.status(409).json({ message: 'Another employee already uses this email.' });
        }

        await pool.query(
            `UPDATE employees
             SET first_name = ?, last_name = ?, email = ?, phone = ?, department_id = ?,
                 position = ?, salary = ?, date_of_joining = ?, status = ?
             WHERE id = ?`,
            [first_name, last_name, email, phone || null, department_id, position, salary, date_of_joining, status || 'active', id]
        );

        res.status(200).json({ message: 'Employee updated successfully.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to update employee.' });
    }
}

// DELETE /api/employees/:id
async function deleteEmployee(req, res) {
    try {
        const [result] = await pool.query('DELETE FROM employees WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Employee not found.' });
        }
        res.status(200).json({ message: 'Employee deleted successfully.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to delete employee.' });
    }
}

// GET /api/departments  (used to populate the dropdown in the add/edit form)
async function getAllDepartments(req, res) {
    try {
        const [rows] = await pool.query('SELECT * FROM departments ORDER BY name');
        res.status(200).json({ departments: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to fetch departments.' });
    }
}

module.exports = {
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getAllDepartments
};
