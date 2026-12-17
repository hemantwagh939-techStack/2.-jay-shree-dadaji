
const Donation = require('../models/Donation');
const Expense = require('../models/Expense');
const DonationType = require('../models/DonationType');

// Successful donation filter
const successfulDonationFilter = {
    status: 'Active',
    paymentStatus: { $in: ['Received', 'Cleared'] }
};

// Get Report Summary
const getReportSummary = async (req, res) => {
    try {
        const [donationSummary, expenseSummary, receiptCount] =
            await Promise.all([
                Donation.aggregate([
                    { $match: successfulDonationFilter },
                    {
                        $group: {
                            _id: null,
                            totalDonations: { $sum: '$amount' }
                        }
                    }
                ]),

                Expense.aggregate([
                    {
                        $group: {
                            _id: null,
                            totalExpenses: { $sum: '$amount' }
                        }
                    }
                ]),

                Donation.countDocuments(successfulDonationFilter)
            ]);

        const totalDonations =
            donationSummary[0]?.totalDonations || 0;

        const totalExpenses =
            expenseSummary[0]?.totalExpenses || 0;

        res.status(200).json({
            success: true,
            data: {
                totalDonations,
                totalReceipts: receiptCount,
                totalExpenses,
                remainingBalance: totalDonations - totalExpenses
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate report summary',
            error: error.message
        });
    }
};


// Get Daily Report
const getDailyReport = async (req, res) => {
    try {
        const { date } = req.query;

        // Validate selected date
        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid date (YYYY-MM-DD)'
            });
        }

        const selectedDate = new Date(`${date}T00:00:00.000+05:30`);

        const [year, month, day] = date.split('-').map(Number);

        const calendarDate = new Date(
            Date.UTC(year, month - 1, day)
        );

        if (
            Number.isNaN(selectedDate.getTime()) ||
            calendarDate.getUTCFullYear() !== year ||
            calendarDate.getUTCMonth() !== month - 1 ||
            calendarDate.getUTCDate() !== day
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid calendar date'
            });
        }

        // Selected day boundaries (IST)
        const startDate = selectedDate;
        const endDate = new Date(
            selectedDate.getTime() + 24 * 60 * 60 * 1000
        );

        // Selected month boundaries (IST)
        const monthStart = new Date(
            `${year}-${String(month).padStart(2, '0')}-01T00:00:00.000+05:30`
        );

        const nextMonthStart = new Date(
            year,
            month,
            1
        );

        // Correct IST boundary for next month
        const monthEnd = new Date(
            nextMonthStart.getTime() - (nextMonthStart.getTimezoneOffset() * 60000)
        );

        const nextMonthIST = new Date(
            `${nextMonthStart.getFullYear()}-${String(nextMonthStart.getMonth() + 1).padStart(2, '0')}-01T00:00:00.000+05:30`
        );

        // Selected date filters
        const donationFilter = {
            ...successfulDonationFilter,
            donationDate: {
                $gte: startDate,
                $lt: endDate
            }
        };

        const expenseFilter = {
            expenseDate: {
                $gte: startDate,
                $lt: endDate
            }
        };

        // Monthly filters
        const monthlyDonationFilter = {
            ...successfulDonationFilter,
            donationDate: {
                $gte: monthStart,
                $lt: nextMonthIST
            }
        };

        const monthlyExpenseFilter = {
            expenseDate: {
                $gte: monthStart,
                $lt: nextMonthIST
            }
        };

        const daysInMonth = new Date(
            Date.UTC(year, month, 0)
        ).getUTCDate();

        const [
            donationSummary,
            expenseSummary,
            receiptCount,
            dailyDonations,
            dailyExpenses
        ] = await Promise.all([

            // Selected date donation total
            Donation.aggregate([
                { $match: donationFilter },
                {
                    $group: {
                        _id: null,
                        totalDonations: { $sum: '$amount' }
                    }
                }
            ]),

            // Selected date expense total
            Expense.aggregate([
                { $match: expenseFilter },
                {
                    $group: {
                        _id: null,
                        totalExpenses: { $sum: '$amount' }
                    }
                }
            ]),

            // Selected date receipt count
            Donation.countDocuments(donationFilter),

            // Month-wise daily donation totals
            Donation.aggregate([
                { $match: monthlyDonationFilter },
                {
                    $group: {
                        _id: {
                            $dayOfMonth: {
                                date: '$donationDate',
                                timezone: 'Asia/Kolkata'
                            }
                        },
                        donations: { $sum: '$amount' }
                    }
                }
            ]),

            // Month-wise daily expense totals
            Expense.aggregate([
                { $match: monthlyExpenseFilter },
                {
                    $group: {
                        _id: {
                            $dayOfMonth: {
                                date: '$expenseDate',
                                timezone: 'Asia/Kolkata'
                            }
                        },
                        expenses: { $sum: '$amount' }
                    }
                }
            ])
        ]);

        const totalDonations =
            donationSummary[0]?.totalDonations || 0;

        const totalExpenses =
            expenseSummary[0]?.totalExpenses || 0;

        // Create chart data for every day of selected month
        const dailyChartData = Array.from(
            { length: daysInMonth },
            (_, index) => {
                const currentDay = index + 1;

                const donation = dailyDonations.find(
                    item => item._id === currentDay
                );

                const expense = dailyExpenses.find(
                    item => item._id === currentDay
                );

                return {
                    day: String(currentDay).padStart(2, '0'),
                    donations: donation?.donations || 0,
                    expenses: expense?.expenses || 0
                };
            }
        );

        res.status(200).json({
            success: true,
            data: {
                date,
                totalDonations,
                totalReceipts: receiptCount,
                totalExpenses,
                remainingBalance: totalDonations - totalExpenses,
                dailyChartData
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate daily report',
            error: error.message
        });
    }
};


// Get Monthly Report
const getMonthlyReport = async (req, res) => {
    try {
        const { month } = req.query;

        // Validate YYYY-MM format
        if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid month (YYYY-MM)'
            });
        }

        const [year, selectedMonth] = month.split('-').map(Number);

        if (year < 1000 || year > 9999) {
            return res.status(400).json({
                success: false,
                message: 'Invalid year'
            });
        }

        // Calculate IST date boundaries
        const istOffset = 330 * 60 * 1000;

        const monthStart = new Date(
            Date.UTC(year, selectedMonth - 1, 1) - istOffset
        );

        const nextMonthStart = new Date(
            Date.UTC(year, selectedMonth, 1) - istOffset
        );

        const yearStart = new Date(
            Date.UTC(year, 0, 1) - istOffset
        );

        const nextYearStart = new Date(
            Date.UTC(year + 1, 0, 1) - istOffset
        );

        // Selected month filters
        const donationFilter = {
            ...successfulDonationFilter,
            donationDate: {
                $gte: monthStart,
                $lt: nextMonthStart
            }
        };

        const expenseFilter = {
            expenseDate: {
                $gte: monthStart,
                $lt: nextMonthStart
            }
        };

        // Full year filters for bar chart
        const yearlyDonationFilter = {
            ...successfulDonationFilter,
            donationDate: {
                $gte: yearStart,
                $lt: nextYearStart
            }
        };

        const yearlyExpenseFilter = {
            expenseDate: {
                $gte: yearStart,
                $lt: nextYearStart
            }
        };

        const [donationSummary, expenseSummary, monthlyDonations,
            monthlyExpenses, categorySummary] = await Promise.all([

                // Selected month donation KPIs
                Donation.aggregate([
                    { $match: donationFilter },
                    {
                        $group: {
                            _id: null,
                            totalDonations: { $sum: '$amount' },
                            totalReceipts: { $sum: 1 }
                        }
                    }
                ]),

                // Selected month expense KPI
                Expense.aggregate([
                    { $match: expenseFilter },
                    {
                        $group: {
                            _id: null,
                            totalExpenses: { $sum: '$amount' }
                        }
                    }
                ]),

                // Donation totals for each month
                Donation.aggregate([
                    { $match: yearlyDonationFilter },
                    {
                        $group: {
                            _id: {
                                $month: {
                                    date: '$donationDate',
                                    timezone: 'Asia/Kolkata'
                                }
                            },
                            total: { $sum: '$amount' }
                        }
                    }
                ]),

                // Expense totals for each month
                Expense.aggregate([
                    { $match: yearlyExpenseFilter },
                    {
                        $group: {
                            _id: {
                                $month: {
                                    date: '$expenseDate',
                                    timezone: 'Asia/Kolkata'
                                }
                            },
                            total: { $sum: '$amount' }
                        }
                    }
                ]),

                // Selected month donation category distribution
                Donation.aggregate([
                    { $match: donationFilter },
                    {
                        $group: {
                            _id: '$donationType',
                            total: { $sum: '$amount' }
                        }
                    },
                    {
                        $lookup: {
                            from: DonationType.collection.name,
                            localField: '_id',
                            foreignField: '_id',
                            as: 'donationTypeInfo'
                        }
                    },
                    {
                        $unwind: {
                            path: '$donationTypeInfo',
                            preserveNullAndEmptyArrays: true
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            name: {
                                $ifNull: [
                                    '$donationTypeInfo.name',
                                    'अज्ञात'
                                ]
                            },
                            total: 1
                        }
                    },
                    { $sort: { total: -1 } }
                ])
            ]);

        const totalDonations =
            donationSummary[0]?.totalDonations || 0;

        const totalReceipts =
            donationSummary[0]?.totalReceipts || 0;

        const totalExpenses =
            expenseSummary[0]?.totalExpenses || 0;

        // Prepare January to December chart data
        const monthNames = [
            'जाने..', 'फेब्रु..', 'मार्च',
            'एप्रिल', 'मे', 'जून',
            'जुलै', 'ऑगस्ट', 'सप्टें..',
            'ऑक्टो..', 'नोव्हें..', 'डिसें..'
        ];

        const donationMap = new Map(
            monthlyDonations.map(item => [item._id, item.total])
        );

        const expenseMap = new Map(
            monthlyExpenses.map(item => [item._id, item.total])
        );

        const barChartData = monthNames.map((name, index) => ({
            month: name,
            donations: donationMap.get(index + 1) || 0,
            expenses: expenseMap.get(index + 1) || 0
        }));

        res.status(200).json({
            success: true,
            data: {
                month,
                totalDonations,
                totalReceipts,
                totalExpenses,
                remainingBalance: totalDonations - totalExpenses,
                barChartData,
                donutChartData: categorySummary
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate monthly report',
            error: error.message
        });
    }
};

// Get Donation Type Report
const getDonationTypeReport = async (req, res) => {
    try {
        const { year } = req.query;

        // Validate year
        if (!year || !/^\d{4}$/.test(year)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid year (YYYY)'
            });
        }

        const selectedYear = Number(year);

        if (selectedYear < 1000 || selectedYear > 9999) {
            return res.status(400).json({
                success: false,
                message: 'Invalid year'
            });
        }

        // Calculate IST year boundaries
        const istOffset = 330 * 60 * 1000;

        const yearStart = new Date(
            Date.UTC(selectedYear, 0, 1) - istOffset
        );

        const nextYearStart = new Date(
            Date.UTC(selectedYear + 1, 0, 1) - istOffset
        );

        const donationFilter = {
            ...successfulDonationFilter,
            donationDate: {
                $gte: yearStart,
                $lt: nextYearStart
            }
        };

        const expenseFilter = {
            expenseDate: {
                $gte: yearStart,
                $lt: nextYearStart
            }
        };

        // Fetch report totals and category data
        const [
            donationTotal,
            totalReceipts,
            expenseTotal,
            categorySummary
        ] = await Promise.all([

            Donation.aggregate([
                { $match: donationFilter },
                {
                    $group: {
                        _id: null,
                        total: { $sum: '$amount' }
                    }
                }
            ]),

            Donation.countDocuments(donationFilter),

            Expense.aggregate([
                { $match: expenseFilter },
                {
                    $group: {
                        _id: null,
                        total: { $sum: '$amount' }
                    }
                }
            ]),

            Donation.aggregate([
                { $match: donationFilter },
                {
                    $group: {
                        _id: '$donationType',
                        total: { $sum: '$amount' }
                    }
                },
                {
                    $lookup: {
                        from: DonationType.collection.name,
                        localField: '_id',
                        foreignField: '_id',
                        as: 'donationTypeInfo'
                    }
                },
                {
                    $unwind: {
                        path: '$donationTypeInfo',
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        _id: 0,
                        name: {
                            $ifNull: [
                                '$donationTypeInfo.name',
                                'अज्ञात'
                            ]
                        },
                        total: 1
                    }
                },
                { $sort: { total: -1 } }
            ])
        ]);

        const totalDonations = donationTotal[0]?.total || 0;
        const totalExpenses = expenseTotal[0]?.total || 0;

        const remainingBalance = totalDonations - totalExpenses;

        res.status(200).json({
            success: true,
            data: {
                year: String(selectedYear),
                totalDonations,
                totalReceipts,
                totalExpenses,
                remainingBalance,
                categoryData: categorySummary
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate donation type report',
            error: error.message
        });
    }
};

// Get Yearly Report
const getYearlyReport = async (req, res) => {
    try {
        const { year } = req.query;

        // Validate year
        if (!year || !/^\d{4}$/.test(year)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid year (YYYY)'
            });
        }

        const selectedYear = Number(year);

        if (selectedYear < 1000 || selectedYear > 9999) {
            return res.status(400).json({
                success: false,
                message: 'Invalid year'
            });
        }

        // Calculate IST year boundaries
        const istOffset = 330 * 60 * 1000;

        const yearStart = new Date(
            Date.UTC(selectedYear, 0, 1) - istOffset
        );

        const nextYearStart = new Date(
            Date.UTC(selectedYear + 1, 0, 1) - istOffset
        );

        // Selected year filters
        const donationFilter = {
            ...successfulDonationFilter,
            donationDate: {
                $gte: yearStart,
                $lt: nextYearStart
            }
        };

        const expenseFilter = {
            expenseDate: {
                $gte: yearStart,
                $lt: nextYearStart
            }
        };

        const [
            donationSummary,
            expenseSummary,
            yearlyDonations,
            yearlyExpenses,
            categorySummary
        ] = await Promise.all([

            // Selected year donation KPIs
            Donation.aggregate([
                { $match: donationFilter },
                {
                    $group: {
                        _id: null,
                        totalDonations: { $sum: '$amount' },
                        totalReceipts: { $sum: 1 }
                    }
                }
            ]),

            // Selected year expense KPI
            Expense.aggregate([
                { $match: expenseFilter },
                {
                    $group: {
                        _id: null,
                        totalExpenses: { $sum: '$amount' }
                    }
                }
            ]),

            // Successful donations grouped by year
            Donation.aggregate([
                { $match: successfulDonationFilter },
                {
                    $group: {
                        _id: {
                            $year: {
                                date: '$donationDate',
                                timezone: 'Asia/Kolkata'
                            }
                        },
                        total: { $sum: '$amount' }
                    }
                }
            ]),

            // Expenses grouped by year
            Expense.aggregate([
                {
                    $group: {
                        _id: {
                            $year: {
                                date: '$expenseDate',
                                timezone: 'Asia/Kolkata'
                            }
                        },
                        total: { $sum: '$amount' }
                    }
                }
            ]),

            // Selected year donation category distribution
            Donation.aggregate([
                { $match: donationFilter },
                {
                    $group: {
                        _id: '$donationType',
                        total: { $sum: '$amount' }
                    }
                },
                {
                    $lookup: {
                        from: DonationType.collection.name,
                        localField: '_id',
                        foreignField: '_id',
                        as: 'donationTypeInfo'
                    }
                },
                {
                    $unwind: {
                        path: '$donationTypeInfo',
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        _id: 0,
                        name: {
                            $ifNull: [
                                '$donationTypeInfo.name',
                                'अज्ञात'
                            ]
                        },
                        total: 1
                    }
                },
                { $sort: { total: -1 } }
            ])
        ]);

        const totalDonations =
            donationSummary[0]?.totalDonations || 0;

        const totalReceipts =
            donationSummary[0]?.totalReceipts || 0;

        const totalExpenses =
            expenseSummary[0]?.totalExpenses || 0;

        // Combine all years available in donation or expense records
        const donationMap = new Map(
            yearlyDonations.map(item => [item._id, item.total])
        );

        const expenseMap = new Map(
            yearlyExpenses.map(item => [item._id, item.total])
        );

        const availableYears = [
            ...new Set([
                ...donationMap.keys(),
                ...expenseMap.keys()
            ])
        ].sort((a, b) => a - b);

        const barChartData = availableYears.map(itemYear => ({
            year: String(itemYear),
            donations: donationMap.get(itemYear) || 0,
            expenses: expenseMap.get(itemYear) || 0
        }));

        res.status(200).json({
            success: true,
            data: {
                year: String(selectedYear),
                totalDonations,
                totalReceipts,
                totalExpenses,
                remainingBalance: totalDonations - totalExpenses,
                barChartData,
                donutChartData: categorySummary
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate yearly report',
            error: error.message
        });
    }
};


module.exports = {
    getReportSummary,
    getDailyReport,
    getMonthlyReport,
    getYearlyReport,
    getDonationTypeReport
};
