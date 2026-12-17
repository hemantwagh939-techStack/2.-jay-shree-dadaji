
const mongoose = require('mongoose');

const templeSettingsSchema = new mongoose.Schema(
    {
        settingsKey: {
            type: String,
            default: 'temple',
            unique: true,
            immutable: true
        },
        templeName: {
            type: String,
            required: [true, 'Temple name is required'],
            trim: true,
            maxlength: 150
        },
        address: {
            type: String,
            required: [true, 'Temple address is required'],
            trim: true,
            maxlength: 300
        },
        contactNumber: {
            type: String,
            trim: true,
            match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit mobile number']
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
        },
        photoData: {
            type: Buffer,
            default: null
        },
        photoContentType: {
            type: String,
            enum: ['image/jpeg', 'image/png'],
            default: null
        }
    },
    { timestamps: true }
);

const TempleSettings = mongoose.model('TempleSettings', templeSettingsSchema);

module.exports = TempleSettings;
