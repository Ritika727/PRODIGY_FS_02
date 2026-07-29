const jwt = require('jsonwebtoken');

// Reads the JWT out of the httpOnly cookie and verifies it.
// If it's valid, the decoded admin info is attached to req.admin for later use.
function verifyToken(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: 'Not authenticated. Please log in.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.admin = decoded; // { id, username, role }
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Session expired or invalid. Please log in again.' });
    }
}

// Restricts a route to specific roles, e.g. authorizeRoles('admin')
// Must be used AFTER verifyToken, since it relies on req.admin being set.
function authorizeRoles(...allowedRoles) {
    return (req, res, next) => {
        if (!req.admin || !allowedRoles.includes(req.admin.role)) {
            return res.status(403).json({ message: 'You do not have permission to perform this action.' });
        }
        next();
    };
}

module.exports = { verifyToken, authorizeRoles };
