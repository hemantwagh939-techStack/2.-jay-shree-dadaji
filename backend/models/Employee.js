
const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Employee name is required'],
            trim: true,
            minlength: 2,
            maxlength: 100
        },

        role: {
            type: String,
            required: [true, 'Employee role is required'],
            enum: [
                'व्यवस्थापक',
                'लेखनिक',
                'कॅशियर',
                'सहाय्यक'
            ]
        },

        mobile: {
            type: String,
            required: [true, 'Mobile number is required'],
            unique: true,
            trim: true,
            match: [
                /^[0-9]{10}$/,
                'Please enter a valid 10-digit mobile number'
            ]
        },

        active: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const Employee = mongoose.model('Employee', employeeSchema);

module.exports = Employee;
