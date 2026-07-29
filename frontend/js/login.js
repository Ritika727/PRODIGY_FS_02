// Change this if your backend runs on a different port.
const API_BASE = 'http://localhost:5000/api';

const form = document.getElementById('loginForm');
const alertBox = document.getElementById('alertBox');

function showAlert(message) {
    alertBox.textContent = message;
    alertBox.style.display = 'block';
}

function clearFieldErrors() {
    document.querySelectorAll('.error-msg').forEach(el => { el.style.display = 'none'; el.textContent = ''; });
}

// Basic client-side validation, purely for fast feedback.
// The real security check always happens again on the server.
function validateForm(email, password) {
    let valid = true;
    if (!email) {
        document.getElementById('emailError').textContent = 'Email is required.';
        document.getElementById('emailError').style.display = 'block';
        valid = false;
    }
    if (!password) {
        document.getElementById('passwordError').textContent = 'Password is required.';
        document.getElementById('passwordError').style.display = 'block';
        valid = false;
    }
    return valid;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertBox.style.display = 'none';
    clearFieldErrors();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!validateForm(email, password)) return;

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include', // needed so the httpOnly cookie gets stored
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            showAlert(data.message || 'Login failed.');
            return;
        }

        // Login succeeded -> go to the dashboard.
        window.location.href = 'dashboard.html';
    } catch (err) {
        showAlert('Could not reach the server. Is the backend running?');
    }
});
