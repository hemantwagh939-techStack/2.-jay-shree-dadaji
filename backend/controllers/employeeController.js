
const Employee = require('../models/Employee');

// @desc    Add a new employee
// @route   POST /api/employees
const createEmployee = async (req, res) => {
    try {
        const { name, role, mobile, active } = req.body;

        // Validate required fields
        if (!name || !role || !mobile) {
            return res.status(400).json({
                success: false,
                message: 'Name, role and mobile number are required'
            });
        }

        // Check duplicate mobile number
        const existingEmployee = await Employee.findOne({
            mobile: mobile.trim()
        });

        if (existingEmployee) {
            return res.status(409).json({
                success: false,
                message: 'This mobile number is already registered'
            });
        }

        const employee = await Employee.create({
            name,
            role,
            mobile: mobile.trim(),
            active: active !== undefined ? active : true
        });

        return res.status(201).json({
            success: true,
            message: 'Employee added successfully',
            employee
        });

    } catch (error) {
        console.error('Create employee error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'This mobile number is already registered'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to add employee'
        });
    }
};


// @desc    Get all employees
// @route   GET /api/employees
const getAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.find().sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: employees.length,
            employees
        });

    } catch (error) {
        console.error('Get employees error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch employees'
        });
    }
};


// @desc    Get single employee
// @route   GET /api/employees/:id
const getEmployeeById = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        return res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        console.error('Get employee error:', error);

        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid employee ID'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch employee'
        });
    }
};


// @desc    Update employee
// @route   PUT /api/employees/:id
const updateEmployee = async (req, res) => {
    try {
        const { name, role, mobile, active } = req.body;

        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Check duplicate mobile number
        if (mobile && mobile.trim() !== employee.mobile) {
            const existingEmployee = await Employee.findOne({
                mobile: mobile.trim(),
                _id: { $ne: employee._id }
            });

            if (existingEmployee) {
                return res.status(409).json({
                    success: false,
                    message: 'This mobile number is already registered'
                });
            }
        }

        // Update employee fields
        if (name !== undefined) employee.name = name;
        if (role !== undefined) employee.role = role;
        if (mobile !== undefined) employee.mobile = mobile.trim();
        if (active !== undefined) employee.active = active;

        await employee.save();

        return res.status(200).json({
            success: true,
            message: 'Employee updated successfully',
            employee
        });

    } catch (error) {
        console.error('Update employee error:', error);

        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid employee ID'
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'This mobile number is already registered'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to update employee'
        });
    }
};


// @desc    Delete employee
// @route   DELETE /api/employees/:id
const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        await employee.deleteOne();

        return res.status(200).json({
            success: true,
            message: 'Employee deleted successfully'
        });

    } catch (error) {
        console.error('Delete employee error:', error);

        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid employee ID'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to delete employee'
        });
    }
};


module.exports = {
    createEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
};
