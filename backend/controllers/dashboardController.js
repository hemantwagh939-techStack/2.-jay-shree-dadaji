
const Donation = require('../models/Donation');
const Devotee = require('../models/Devotee');

// Get Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        // Count only successful and active donations
        const eligibleDonations = {
            status: 'Active',
            paymentStatus: { $in: ['Received', 'Cleared'] }
        };

        // Calculate total donation amount
        const donationTotal = await Donation.aggregate([
            { $match: eligibleDonations },
            {
                $group: {
                    _id: null,
                    totalAmount: { $sum: '$amount' }
                }
            }
        ]);

        const totalDonations = donationTotal[0]?.totalAmount || 0;

        // Count successful donation receipts
        const totalReceipts = await Donation.countDocuments(
            eligibleDonations
        );

        // Count devotees
        const totalDevotees = await Devotee.countDocuments();

        return res.status(200).json({
            success: true,
            stats: {
                totalDonations,
                totalReceipts,
                totalDevotees
            }
        });

    } catch (error) {
        console.error('Dashboard stats error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch dashboard statistics'
        });
    }
};


// Get Donation Category Statistics
const getDonationCategoryStats = async (req, res) => {
    try {
        const categoryStats = await Donation.aggregate([
            {
                $match: {
                    status: 'Active',
                    paymentStatus: {
                        $in: ['Received', 'Cleared']
                    }
                }
            },
            {
                $group: {
                    _id: '$donationType',
                    totalAmount: {
                        $sum: '$amount'
                    }
                }
            },
            {
                $lookup: {
                    from: 'donationtypes',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'category'
                }
            },
            {
                $unwind: '$category'
            },
            {
                $project: {
                    _id: 0,
                    name: '$category.name',
                    totalAmount: 1
                }
            },
            {
                $sort: {
                    totalAmount: -1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            categoryStats
        });

    } catch (error) {
        console.error('Donation Category Stats Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch donation category statistics'
        });
    }
};


module.exports = {
    getDonationCategoryStats,
    getDashboardStats,

    // Get Monthly Donation Statistics
    getMonthlyDonationStats: async (req, res) => {
        try {
            const year = Number(req.query.year) || new Date().getFullYear();
            const istOffset = 330 * 60 * 1000;

            const yearStart = new Date(
                Date.UTC(year, 0, 1) - istOffset
            );

            const nextYearStart = new Date(
                Date.UTC(year + 1, 0, 1) - istOffset
            );
            if (!Number.isInteger(year) || year < 2000 || year > 2100) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid year'
                });
            }

            const monthlyDonations = await Donation.aggregate([
                {
                    $match: {
                        status: 'Active',
                        paymentStatus: {
                            $in: ['Received', 'Cleared']
                        },
                        donationDate: {
                            $gte: yearStart,
                            $lt: nextYearStart
                        }
                    }
                },
                {
                    $group: {
                        _id: {
                            $month: '$donationDate'
                        },
                        totalAmount: {
                            $sum: '$amount'
                        }
                    }
                },
                {
                    $sort: {
                        _id: 1
                    }
                }
            ]);

            const months = [
                'जानेवारी', 'फेब्रुवारी', 'मार्च',
                'एप्रिल', 'मे', 'जून',
                'जुलै', 'ऑगस्ट', 'सप्टेंबर',
                'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'
            ];

            const monthlyData = months.map((month, index) => {
                const found = monthlyDonations.find(
                    item => item._id === index + 1
                );

                return {
                    month,
                    amount: found ? found.totalAmount : 0
                };
            });

            return res.status(200).json({
                success: true,
                year,
                monthlyData
            });

        } catch (error) {
            console.error('Monthly Donation Stats Error:', error);

            return res.status(500).json({
                success: false,
                message: 'Failed to fetch monthly donation statistics'
            });
        }
    }
};


