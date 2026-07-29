const API_BASE = 'http://localhost:5000/api';

let currentAdmin = null;
let allDepartments = [];

const tableBody = document.getElementById('employeeTableBody');
const emptyState = document.getElementById('emptyState');
const alertBox = document.getElementById('alertBox');
const modal = document.getElementById('employeeModal');
const modalTitle = document.getElementById('modalTitle');
const modalAlert = document.getElementById('modalAlert');
const employeeForm = document.getElementById('employeeForm');

function showAlert(message, type = 'success') {
    alertBox.textContent = message;
    alertBox.className = `alert alert-${type}`;
    alertBox.style.display = 'block';
    setTimeout(() => { alertBox.style.display = 'none'; }, 3500);
}

// --- 1. Confirm the admin is actually logged in before showing anything ---
async function checkAuth() {
    try {
        const res = await fetch(`${API_BASE}/auth/me`, { credentials: 'include' });
        if (!res.ok) throw new Error('Not authenticated');
        const data = await res.json();
        currentAdmin = data.admin;
        document.getElementById('adminInfo').textContent = `${currentAdmin.username} (${currentAdmin.role})`;

        // Only 'admin' role may delete records — hide that ability in the UI too.
        if (currentAdmin.role !== 'admin') {
            document.querySelectorAll('.delete-btn').forEach(btn => btn.style.display = 'none');
        }
    } catch (err) {
        window.location.href = 'index.html'; // bounce back to login
    }
}

// --- 2. Load departments (used for both the filter dropdown and the modal form) ---
async function loadDepartments() {
    const res = await fetch(`${API_BASE}/employees/departments`, { credentials: 'include' });
    const data = await res.json();
    allDepartments = data.departments || [];

    const filterSelect = document.getElementById('departmentFilter');
    const formSelect = document.getElementById('department_id');
    formSelect.innerHTML = '<option value="">-- Select Department --</option>';

    allDepartments.forEach(dept => {
        filterSelect.innerHTML += `<option value="${dept.id}">${dept.name}</option>`;
        formSelect.innerHTML += `<option value="${dept.id}">${dept.name}</option>`;
    });
}

// --- 3. Fetch + render employees, respecting current filters ---
async function loadEmployees() {
    const search = document.getElementById('searchInput').value;
    const department_id = document.getElementById('departmentFilter').value;
    const status = document.getElementById('statusFilter').value;

    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (department_id) params.append('department_id', department_id);
    if (status) params.append('status', status);

    const res = await fetch(`${API_BASE}/employees?${params.toString()}`, { credentials: 'include' });
    if (res.status === 401) { window.location.href = 'index.html'; return; }

    const data = await res.json();
    renderTable(data.employees || []);
}

function renderTable(employees) {
    tableBody.innerHTML = '';
    emptyState.style.display = employees.length === 0 ? 'block' : 'none';

    employees.forEach(emp => {
        const canDelete = currentAdmin && currentAdmin.role === 'admin';
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(emp.first_name)} ${escapeHtml(emp.last_name)}</td>
            <td>${escapeHtml(emp.email)}</td>
            <td>${escapeHtml(emp.department_name || '-')}</td>
            <td>${escapeHtml(emp.position || '-')}</td>
            <td>₹${Number(emp.salary).toLocaleString()}</td>
            <td><span class="status-badge status-${emp.status}">${emp.status}</span></td>
            <td class="actions-cell">
                <button class="btn btn-secondary btn-sm edit-btn" data-id="${emp.id}">Edit</button>
                ${canDelete ? `<button class="btn btn-danger btn-sm delete-btn" data-id="${emp.id}">Delete</button>` : ''}
            </td>
        `;
        tableBody.appendChild(row);
    });

    document.querySelectorAll('.edit-btn').forEach(btn => btn.addEventListener('click', () => openEditModal(btn.dataset.id)));
    document.querySelectorAll('.delete-btn').forEach(btn => btn.addEventListener('click', () => deleteEmployee(btn.dataset.id)));
}

// Prevents stored data from being interpreted as HTML (basic XSS defense on the display side).
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// --- 4. Modal open/close ---
function openAddModal() {
    employeeForm.reset();
    document.getElementById('employeeId').value = '';
    modalTitle.textContent = 'Add Employee';
    modalAlert.style.display = 'none';
    clearFieldErrors();
    modal.classList.add('open');
}

async function openEditModal(id) {
    const res = await fetch(`${API_BASE}/employees/${id}`, { credentials: 'include' });
    const data = await res.json();
    const emp = data.employee;

    document.getElementById('employeeId').value = emp.id;
    document.getElementById('first_name').value = emp.first_name;
    document.getElementById('last_name').value = emp.last_name;
    document.getElementById('email').value = emp.email;
    document.getElementById('phone').value = emp.phone || '';
    document.getElementById('department_id').value = emp.department_id || '';
    document.getElementById('position').value = emp.position || '';
    document.getElementById('salary').value = emp.salary;
    document.getElementById('date_of_joining').value = emp.date_of_joining.split('T')[0];
    document.getElementById('status').value = emp.status;

    modalTitle.textContent = 'Edit Employee';
    modalAlert.style.display = 'none';
    clearFieldErrors();
    modal.classList.add('open');
}

function closeModal() { modal.classList.remove('open'); }

function clearFieldErrors() {
    document.querySelectorAll('.error-msg').forEach(el => { el.style.display = 'none'; el.textContent = ''; });
}

// --- 5. Client-side validation mirrors the server rules, for instant feedback ---
function validateEmployeeForm(payload) {
    clearFieldErrors();
    let valid = true;
    const setError = (field, msg) => {
        const el = document.getElementById(`${field}_error`);
        if (el) { el.textContent = msg; el.style.display = 'block'; }
        valid = false;
    };

    if (!payload.first_name) setError('first_name', 'First name is required.');
    if (!payload.last_name) setError('last_name', 'Last name is required.');
    if (!payload.email || !/^\S+@\S+\.\S+$/.test(payload.email)) setError('email', 'Valid email is required.');
    if (!payload.department_id) setError('department_id', 'Please select a department.');
    if (!payload.position) setError('position', 'Position is required.');
    if (!payload.salary || Number(payload.salary) <= 0) setError('salary', 'Salary must be a positive number.');
    if (!payload.date_of_joining) setError('date_of_joining', 'Date of joining is required.');

    return valid;
}

// --- 6. Create / Update submit handler ---
employeeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    modalAlert.style.display = 'none';

    const id = document.getElementById('employeeId').value;
    const payload = {
        first_name: document.getElementById('first_name').value.trim(),
        last_name: document.getElementById('last_name').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        department_id: document.getElementById('department_id').value,
        position: document.getElementById('position').value.trim(),
        salary: document.getElementById('salary').value,
        date_of_joining: document.getElementById('date_of_joining').value,
        status: document.getElementById('status').value
    };

    if (!validateEmployeeForm(payload)) return;

    const url = id ? `${API_BASE}/employees/${id}` : `${API_BASE}/employees`;
    const method = id ? 'PUT' : 'POST';

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (!res.ok) {
            // Show server-side validation errors (the ones that actually matter) if present.
            if (data.errors) {
                data.errors.forEach(err => {
                    const el = document.getElementById(`${err.field}_error`);
                    if (el) { el.textContent = err.message; el.style.display = 'block'; }
                });
            } else {
                modalAlert.textContent = data.message || 'Something went wrong.';
                modalAlert.style.display = 'block';
            }
            return;
        }

        closeModal();
        showAlert(id ? 'Employee updated successfully.' : 'Employee added successfully.');
        loadEmployees();
    } catch (err) {
        modalAlert.textContent = 'Could not reach the server.';
        modalAlert.style.display = 'block';
    }
});

// --- 7. Delete ---
async function deleteEmployee(id) {
    if (!confirm('Are you sure you want to delete this employee record? This cannot be undone.')) return;

    try {
        const res = await fetch(`${API_BASE}/employees/${id}`, { method: 'DELETE', credentials: 'include' });
        const data = await res.json();
        if (!res.ok) { showAlert(data.message || 'Delete failed.', 'error'); return; }
        showAlert('Employee deleted.');
        loadEmployees();
    } catch (err) {
        showAlert('Could not reach the server.', 'error');
    }
}

// --- 8. Logout ---
document.getElementById('logoutBtn').addEventListener('click', async () => {
    await fetch(`${API_BASE}/auth/logout`, { method: 'POST', credentials: 'include' });
    window.location.href = 'index.html';
});

// --- Wire up static elements ---
document.getElementById('addEmployeeBtn').addEventListener('click', openAddModal);
document.getElementById('cancelModalBtn').addEventListener('click', closeModal);
document.getElementById('searchInput').addEventListener('input', debounce(loadEmployees, 400));
document.getElementById('departmentFilter').addEventListener('change', loadEmployees);
document.getElementById('statusFilter').addEventListener('change', loadEmployees);

function debounce(fn, delay) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}

// --- Init ---
(async function init() {
    await checkAuth();
    await loadDepartments();
    await loadEmployees();
})();
