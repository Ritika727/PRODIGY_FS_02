const express = require('express');
const router = express.Router();
const {
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getAllDepartments
} = require('../controllers/employee.controller');
const { verifyToken, authorizeRoles } = require('../middleware/auth.middleware');
const { employeeValidationRules, handleValidation } = require('../middleware/validate.middleware');

// Every route below requires a valid login (verifyToken runs first).
router.use(verifyToken);

router.get('/departments', getAllDepartments);

router.get('/', getAllEmployees);
router.get('/:id', getEmployeeById);

// Both 'admin' and 'hr' roles can create/update...
router.post('/', authorizeRoles('admin', 'hr'), employeeValidationRules, handleValidation, createEmployee);
router.put('/:id', authorizeRoles('admin', 'hr'), employeeValidationRules, handleValidation, updateEmployee);

// ...but only 'admin' can delete. This is the role-based access control piece.
router.delete('/:id', authorizeRoles('admin'), deleteEmployee);

module.exports = router;
