
const TempleSettings = require('../models/TempleSettings');

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const getTempleSettings = async (req, res) => {
    try {
        let settings = await TempleSettings.findOne({ settingsKey: 'temple' });

        if (!settings) {
            settings = await TempleSettings.create({
                settingsKey: 'temple',
                templeName: 'जय श्री दादाजी, सांगवी',
                address: 'सांगवी, ता. नाशिक, जि. नाशिक',
                contactNumber: '9876543210',
                email: 'info@dadajisangvi.org'
            });
        }

        const data = settings.toObject();

        // Convert image Buffer to Base64 for frontend display
        data.photoData = settings.photoData
            ? settings.photoData.toString('base64')
            : null;

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch temple settings',
            error: error.message
        });
    }
};

const updateTempleSettings = async (req, res) => {
    try {
        const {
            templeName,
            address,
            contactNumber,
            email,
            photoData,
            photoContentType
        } = req.body;

        const updateData = {
            templeName,
            address,
            contactNumber,
            email
        };

        // Process image only when a new image is selected
        if (photoData) {
            if (!['image/jpeg', 'image/png'].includes(photoContentType)) {
                return res.status(400).json({
                    success: false,
                    message: 'Only JPG and PNG images are allowed.'
                });
            }

            const imageBuffer = Buffer.from(photoData, 'base64');

            if (!imageBuffer.length || imageBuffer.length > MAX_IMAGE_SIZE) {
                return res.status(400).json({
                    success: false,
                    message: 'Image size must not exceed 2 MB.'
                });
            }

            updateData.photoData = imageBuffer;
            updateData.photoContentType = photoContentType;
        }

        const settings = await TempleSettings.findOneAndUpdate(
            { settingsKey: 'temple' },
            {
                $set: updateData,
                $unset: { photoUrl: 1 }
            },
            {
                new: true,
                runValidators: true,
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        res.status(200).json({
            success: true,
            message: 'Temple settings updated successfully',
            data: {
                ...settings.toObject(),
                photoData: settings.photoData
                    ? settings.photoData.toString('base64')
                    : null
            }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Failed to update temple settings',
            error: error.message
        });
    }
};

module.exports = {
    getTempleSettings,
    updateTempleSettings
};
