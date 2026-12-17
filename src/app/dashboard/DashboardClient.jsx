
'use client';

import { useState, useEffect } from 'react';

import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from 'recharts';

import { IndianRupee, ReceiptText, UserGroup } from 'lucide-react';

export default function DashboardClient() {

    const [stats, setStats] = useState({
        totalDonations: 0,
        totalReceipts: 0,
        totalDevotees: 0,
    });

    const [loading, setLoading] = useState(true);

    const currentYear = new Date().getFullYear();

    const [selectedYear, setSelectedYear] = useState(currentYear);

    const availableYears = Array.from(
        { length: 2101 - currentYear },
        (_, index) => currentYear + index
    );

    const [monthlyData, setMonthlyData] = useState([]);
    const [monthlyLoading, setMonthlyLoading] = useState(true);

    const [categoryData, setCategoryData] = useState([]);
    const [categoryLoading, setCategoryLoading] = useState(true);


    // Fetch Dashboard Statistics
    useEffect(() => {
        const fetchDashboardStats = async () => {
            try {
                const API_URL =
                    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

                const response = await fetch(`${API_URL}/api/dashboard/stats`, {
                    method: 'GET',
                    credentials: 'include',
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Dashboard data fetch failed');
                }

                setStats(data.stats);

            } catch (error) {
                console.error('Dashboard Stats Error:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardStats();
    }, []);


    // Fetch Monthly Donation Statistics
    useEffect(() => {
        const fetchMonthlyStats = async () => {
            try {
                setMonthlyLoading(true);

                const API_URL =
                    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

                const response = await fetch(
                    `${API_URL}/api/dashboard/monthly-stats?year=${selectedYear}`,
                    {
                        method: 'GET',
                        credentials: 'include',
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Monthly stats fetch failed');
                }

                setMonthlyData(data.monthlyData);

            } catch (error) {
                console.error('Monthly Stats Error:', error);
            } finally {
                setMonthlyLoading(false);
            }
        };

        fetchMonthlyStats();
    }, [selectedYear]);


    // Fetch Donation Category Statistics
    useEffect(() => {
        const fetchCategoryStats = async () => {
            try {
                setCategoryLoading(true);

                const API_URL =
                    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

                const response = await fetch(
                    `${API_URL}/api/dashboard/category-stats`,
                    {
                        method: 'GET',
                        credentials: 'include',
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Category stats fetch failed');
                }

                const colors = [
                    '#22A6B3',
                    '#D9822B',
                    '#F5B041',
                    '#E05638',
                    '#8E44AD',
                ];

                const totalAmount = data.categoryStats.reduce(
                    (sum, item) => sum + item.totalAmount,
                    0
                );

                const formattedData = data.categoryStats.map((item, index) => ({
                    name: item.name,
                    totalAmount: item.totalAmount,
                    value: totalAmount > 0
                        ? Number(((item.totalAmount / totalAmount) * 100).toFixed(1))
                        : 0,
                    color: colors[index % colors.length],
                }));

                setCategoryData(formattedData);

            } catch (error) {
                console.error('Category Stats Error:', error);
            } finally {
                setCategoryLoading(false);
            }
        };

        fetchCategoryStats();
    }, []);


    return (
        <>
            {/* Header */}
            <Header />

            <div className="flex min-h-screen bg-orange-50/30">

                {/* Sidebar */}
                <Sidebar />

                {/* Main Content */}
                <main className="flex-1 min-w-0 p-2 sm:p-4 md:p-6">

                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-3 sm:p-4 md:p-6 space-y-5 md:space-y-6">

                        {/* Header Row */}
                        <div className="flex flex-wrap items-center justify-between gap-3">

                            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                                डॅशबोर्ड
                            </h1>

                            <div className="flex items-center gap-2 w-full sm:w-auto">

                                <span className="text-sm font-medium text-gray-600">
                                    वर्ष:
                                </span>

                                <select
                                    value={selectedYear}
                                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                                    className="flex-1 sm:flex-none border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                                >
                                    {availableYears.map((year) => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                                </select>

                            </div>
                        </div>


                        {/* KPI Cards */}
                        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-3 gap-3">

                            {/* Total Donation */}
                            <div className="bg-green-50/70 border border-green-300 rounded-xl p-3 sm:p-4 flex items-center gap-3 min-w-0">

                                <div className="p-2.5 bg-green-100 text-green-700 rounded-lg shrink-0">
                                    <IndianRupee className="w-6 h-6" />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-lg sm:text-xl font-bold text-green-800 break-words">
                                        {loading
                                            ? 'लोड होत आहे...'
                                            : `₹ ${Number(stats.totalDonations).toLocaleString('en-IN')}`}
                                    </p>

                                    <p className="text-xs text-gray-600 font-medium">
                                        एकूण देणगी
                                    </p>
                                </div>

                            </div>


                            {/* Total Receipts */}
                            <div className="bg-purple-50/70 border border-purple-300 rounded-xl p-3 sm:p-4 flex items-center gap-3 min-w-0">

                                <div className="p-2.5 bg-purple-100 text-purple-700 rounded-lg shrink-0">
                                    <ReceiptText className="w-6 h-6" />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-lg sm:text-xl font-bold text-purple-900">
                                        {loading
                                            ? 'लोड होत आहे...'
                                            : Number(stats.totalReceipts).toLocaleString('en-IN')}
                                    </p>

                                    <p className="text-xs text-gray-600 font-medium">
                                        एकूण पावत्या
                                    </p>
                                </div>

                            </div>


                            {/* Total Devotees */}
                            <div className="bg-red-50/70 border border-red-300 rounded-xl p-3 sm:p-4 flex items-center gap-3 min-w-0">

                                <div className="p-2.5 bg-red-100 text-red-700 rounded-lg shrink-0">
                                    <UserGroup className="w-6 h-6" />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-lg sm:text-xl font-bold text-red-800">
                                        {loading
                                            ? 'लोड होत आहे...'
                                            : Number(stats.totalDevotees).toLocaleString('en-IN')}
                                    </p>

                                    <p className="text-xs text-gray-600 font-medium">
                                        एकूण भक्त
                                    </p>
                                </div>

                            </div>

                        </div>


                        {/* Charts Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 pt-2">

                            {/* Monthly Bar Chart */}
                            <div className="min-w-0 border border-gray-200 rounded-xl p-3 sm:p-4 overflow-hidden">

                                <h3 className="font-bold text-gray-800 mb-4">
                                    मासिक देणगी ({selectedYear})
                                </h3>

                                <div
                                    className="w-full min-w-0"
                                    style={{ height: 260 }}
                                >

                                    {monthlyLoading ? (
                                        <div className="h-full flex items-center justify-center text-gray-500 text-sm">
                                            देणगी माहिती लोड होत आहे...
                                        </div>
                                    ) : (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart
                                                data={monthlyData}
                                                margin={{
                                                    top: 10,
                                                    right: 5,
                                                    left: 0,
                                                    bottom: 5,
                                                }}
                                            >
                                                <XAxis
                                                    dataKey="month"
                                                    tick={{ fontSize: 11 }}
                                                    interval="preserveStartEnd"
                                                />

                                                <YAxis
                                                    width={45}
                                                    tick={{ fontSize: 11 }}
                                                    tickFormatter={(value) => `${value / 1000}K`}
                                                />

                                                <Tooltip
                                                    formatter={(value) =>
                                                        `₹ ${Number(value).toLocaleString('en-IN')}`
                                                    }
                                                />

                                                <Bar
                                                    dataKey="amount"
                                                    fill="#E65C19"
                                                    radius={[4, 4, 0, 0]}
                                                />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    )}

                                </div>

                            </div>


                            {/* Donation Category Donut Chart */}
                            <div className="min-w-0 border border-gray-200 rounded-xl p-3 sm:p-4 overflow-hidden">

                                <h3 className="font-bold text-gray-800 mb-4">
                                    देणगी प्रकारानुसार
                                </h3>

                                <div className="flex flex-col min-[500px]:flex-row items-center justify-between gap-4">

                                    {/* Donut Chart */}
                                    <div
                                        className="shrink-0"
                                        style={{
                                            width: 180,
                                            height: 180,
                                        }}
                                    >

                                        {categoryLoading ? (
                                            <div className="h-full flex items-center justify-center text-gray-500 text-sm">
                                                देणगी माहिती लोड होत आहे...
                                            </div>
                                        ) : categoryData.length === 0 ? (
                                            <div className="h-full flex items-center justify-center text-gray-500 text-sm text-center">
                                                देणगी माहिती उपलब्ध नाही.
                                            </div>
                                        ) : (
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={categoryData}
                                                        dataKey="value"
                                                        nameKey="name"
                                                        innerRadius={45}
                                                        outerRadius={75}
                                                        paddingAngle={2}
                                                    >
                                                        {categoryData.map((entry, idx) => (
                                                            <Cell
                                                                key={idx}
                                                                fill={entry.color}
                                                            />
                                                        ))}
                                                    </Pie>

                                                    <Tooltip
                                                        formatter={(value, name, props) => [
                                                            `₹ ${Number(props.payload.totalAmount).toLocaleString('en-IN')} (${value}%)`,
                                                            name
                                                        ]}
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        )}

                                    </div>


                                    {/* Category Legend */}
                                    <div className="flex-1 space-y-3 w-full min-w-0">

                                        {categoryLoading ? (
                                            <p className="text-sm text-gray-500">
                                                देणगी प्रकार लोड होत आहेत...
                                            </p>
                                        ) : categoryData.length === 0 ? (
                                            <p className="text-sm text-gray-500">
                                                देणगी माहिती उपलब्ध नाही.
                                            </p>
                                        ) : (
                                            categoryData.map((item) => (

                                                <div
                                                    key={item.name}
                                                    className="flex items-center justify-between text-sm gap-2"
                                                >

                                                    <div className="flex items-center gap-2 min-w-0">

                                                        <span
                                                            className="w-3 h-3 rounded-full shrink-0"
                                                            style={{
                                                                backgroundColor: item.color,
                                                            }}
                                                        />

                                                        <span className="text-gray-700 break-words">
                                                            {item.name}
                                                        </span>

                                                    </div>

                                                    <span className="font-bold text-gray-900 whitespace-nowrap">
                                                        {item.value}%
                                                    </span>

                                                </div>

                                            ))
                                        )}

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </main>

            </div>
        </>
    );
}
