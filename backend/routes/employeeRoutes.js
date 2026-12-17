
const express = require('express');
const router = express.Router();

const protectAdmin = require('../middleware/authMiddleware');

const {
    createEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
} = require('../controllers/employeeController');

// Protect all employee routes
router.use(protectAdmin);

// Add employee
router.post('/', createEmployee);

// Get all employees
router.get('/', getAllEmployees);

// Get single employee
router.get('/:id', getEmployeeById);

// Update employee
router.put('/:id', updateEmployee);

// Delete employee
router.delete('/:id', deleteEmployee);

module.exports = router;
