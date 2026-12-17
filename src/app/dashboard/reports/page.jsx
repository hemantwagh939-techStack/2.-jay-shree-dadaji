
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

import { IndianRupee, ReceiptText } from 'lucide-react';

export default function Report() {

  // Donation Category Data
  const categoryColors = [
    '#22A6B3',
    '#D9822B',
    '#F5B041',
    '#E05638',
    '#8E44AD',
  ];



  const [activeTab, setActiveTab] = useState('monthly');

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  // Yearly Report API data
  const [yearlyReport, setYearlyReport] = useState(null);
  const [yearlyLoading, setYearlyLoading] = useState(false);
  const [yearlyError, setYearlyError] = useState('');

  // Monthly Report API data
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [monthlyLoading, setMonthlyLoading] = useState(false);
  const [monthlyError, setMonthlyError] = useState('');

  // Daily Report API data
  const [dailyReport, setDailyReport] = useState(null);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dailyError, setDailyError] = useState('');

  // Donation Type Report API data
  const [typeReport, setTypeReport] = useState(null);
  const [typeLoading, setTypeLoading] = useState(false);
  const [typeError, setTypeError] = useState('');
  const categoryData = (typeReport?.categoryData || []).map((item, index) => ({
    ...item,
    color: categoryColors[index % categoryColors.length],
  }));

  const today = new Date();

  const [selectedDate, setSelectedDate] = useState(
    today.toISOString().split('T')[0]
  );

  const [selectedMonth, setSelectedMonth] = useState(
    today.getMonth() + 1
  );

  const [selectedYear, setSelectedYear] = useState(
    today.getFullYear()
  );

  // Fetch Yearly Report
  useEffect(() => {
    if (activeTab !== 'yearly') return;

    let ignore = false;

    const fetchYearlyReport = async () => {
      try {
        setYearlyLoading(true);
        setYearlyError('');

        const response = await fetch(
          `${API_URL}/api/reports/yearly?year=${selectedYear}`,
          {
            method: 'GET',
            credentials: 'include',
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || 'वार्षिक अहवाल मिळवता आला नाही.'
          );
        }

        if (!ignore) {
          setYearlyReport(result.data);
        }

      } catch (error) {
        if (!ignore) {
          setYearlyError(error.message);
        }
      } finally {
        if (!ignore) {
          setYearlyLoading(false);
        }
      }
    };

    fetchYearlyReport();

    return () => {
      ignore = true;
    };

  }, [activeTab, selectedYear]);

  // Fetch Monthly Report
  useEffect(() => {
    if (activeTab !== 'monthly') return;

    let ignore = false;

    const fetchMonthlyReport = async () => {
      try {
        setMonthlyLoading(true);
        setMonthlyError('');

        const monthValue = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;

        const response = await fetch(
          `${API_URL}/api/reports/monthly?month=${monthValue}`,
          {
            method: 'GET',
            credentials: 'include',
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || 'मासिक अहवाल मिळवता आला नाही.'
          );
        }

        if (!ignore) {
          setMonthlyReport(result.data);
        }

      } catch (error) {
        if (!ignore) {
          setMonthlyError(error.message);
        }
      } finally {
        if (!ignore) {
          setMonthlyLoading(false);
        }
      }
    };

    fetchMonthlyReport();

    return () => {
      ignore = true;
    };

  }, [activeTab, selectedMonth, selectedYear]);

  // Fetch Donation Type Report
  useEffect(() => {
    if (activeTab !== 'type') return;

    let ignore = false;

    const fetchTypeReport = async () => {
      try {
        setTypeLoading(true);
        setTypeError('');

        const response = await fetch(
          `${API_URL}/api/reports/donation-types?year=${selectedYear}`,
          {
            method: 'GET',
            credentials: 'include',
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || 'देणगी प्रकार अहवाल मिळवता आला नाही.'
          );
        }

        if (!ignore) {
          setTypeReport(result.data);
        }

      } catch (error) {
        if (!ignore) {
          setTypeError(error.message);
        }
      } finally {
        if (!ignore) {
          setTypeLoading(false);
        }
      }
    };

    fetchTypeReport();

    return () => {
      ignore = true;
    };

  }, [activeTab, selectedYear]);

  // Fetch Daily Report
  useEffect(() => {
    if (activeTab !== 'daily') return;

    let ignore = false;

    const fetchDailyReport = async () => {
      try {
        setDailyLoading(true);
        setDailyError('');

        const response = await fetch(
          `${API_URL}/api/reports/daily?date=${selectedDate}`,
          {
            method: 'GET',
            credentials: 'include',
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || 'दैनंदिन अहवाल मिळवता आला नाही.'
          );
        }

        if (!ignore) {
          setDailyReport(result.data);
        }

      } catch (error) {
        if (!ignore) {
          setDailyError(error.message);
        }
      } finally {
        if (!ignore) {
          setDailyLoading(false);
        }
      }
    };

    fetchDailyReport();

    return () => {
      ignore = true;
    };

  }, [activeTab, selectedDate]);

  const tabs = [
    { id: 'daily', label: 'दैनंदिन अहवाल' },
    { id: 'monthly', label: 'मासिक अहवाल' },
    { id: 'yearly', label: 'वार्षिक अहवाल' },
    { id: 'type', label: 'देणगी प्रकार अहवाल' },
  ];

  return (
    <>
      {/* Header */}
      <Header />

      <div className="flex min-h-screen bg-orange-50/30">

        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 md:p-6">

          <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-4 md:p-6 space-y-6">

            {/* Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-4">

              <h1 className="text-2xl font-bold text-gray-900">
                अहवाल / रिपोर्ट्स
              </h1>

              <div className="flex items-center gap-2">

                {activeTab === 'daily' && (
                  <>
                    <span className="text-sm font-medium text-gray-600">
                      तारीख:
                    </span>

                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
                    />
                  </>
                )}

                {activeTab === 'monthly' && (
                  <>
                    <span className="text-sm font-medium text-gray-600">
                      महिना:
                    </span>

                    <select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(Number(e.target.value))}
                      className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
                    >
                      {[
                        'जानेवारी', 'फेब्रुवारी', 'मार्च',
                        'एप्रिल', 'मे', 'जून',
                        'जुलै', 'ऑगस्ट', 'सप्टेंबर',
                        'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'
                      ].map((month, index) => (
                        <option key={index} value={index + 1}>
                          {month}
                        </option>
                      ))}
                    </select>

                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(Number(e.target.value))}
                      className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
                    >
                      {[today.getFullYear(), today.getFullYear() - 1, today.getFullYear() - 2].map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </>
                )}

                {activeTab === 'yearly' && (
                  <>
                    <span className="text-sm font-medium text-gray-600">
                      वर्ष:
                    </span>

                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(Number(e.target.value))}
                      className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
                    >
                      {[
                        ...new Set([
                          today.getFullYear(),
                          selectedYear,
                          ...(yearlyReport?.barChartData || []).map(
                            (item) => Number(item.year)
                          ),
                        ]),
                      ].sort((a, b) => b - a).map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </>
                )}

                {activeTab === 'type' && (
                  <>
                    <span className="text-sm font-medium text-gray-600">
                      वर्ष:
                    </span>

                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(Number(e.target.value))}
                      className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
                    >
                      {[
                        ...new Set([
                          today.getFullYear(),
                          selectedYear,
                          ...(yearlyReport?.barChartData || []).map(
                            (item) => Number(item.year)
                          ),
                        ]),
                      ].sort((a, b) => b - a).map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </div>
            </div>

            {/* Report Tabs */}
            <div className="flex flex-wrap gap-3">

              {tabs.map((tab) => (

                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${activeTab === tab.id
                    ? 'bg-[#E65C19] text-white shadow'
                    : 'bg-gray-100 text-gray-700 hover:bg-orange-50'
                    }`}
                >
                  {tab.label}
                </button>

              ))}

            </div>

            {/* Selected Report Period */}
            <div className="text-sm text-gray-500 font-medium">
              {activeTab === 'daily' && (
                <>अहवाल तारीख: {selectedDate}</>
              )}

              {activeTab === 'monthly' && (
                <>
                  अहवाल महिना: {selectedMonth}/{selectedYear}
                </>
              )}

              {activeTab === 'yearly' && (
                <>अहवाल वर्ष: {selectedYear}</>
              )}

              {activeTab === 'type' && (
                <>
                  देणगी प्रकार अहवाल: {selectedYear}
                </>
              )}
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

              {/* Total Donation */}
              <div className="bg-green-50/70 border border-green-200 rounded-xl p-4 flex items-center gap-3">

                <div className="p-2.5 bg-green-100 text-green-700 rounded-lg">
                  <IndianRupee className="w-6 h-6" />
                </div>

                <div>
                  <p className="text-xl font-bold text-green-800">
                    {activeTab === 'type'
                      ? typeReport
                        ? `₹ ${Number(typeReport.totalDonations).toLocaleString('en-IN')}`
                        : typeLoading ? 'लोड होत आहे...' : '—'
                      : activeTab === 'yearly'
                        ? yearlyReport
                          ? `₹ ${Number(yearlyReport.totalDonations).toLocaleString('en-IN')}`
                          : yearlyLoading ? 'लोड होत आहे...' : '—'
                        : activeTab === 'monthly'
                          ? monthlyReport
                            ? `₹ ${Number(monthlyReport.totalDonations).toLocaleString('en-IN')}`
                            : monthlyLoading ? 'लोड होत आहे...' : '—'
                          : dailyReport
                            ? `₹ ${Number(dailyReport.totalDonations).toLocaleString('en-IN')}`
                            : dailyLoading ? 'लोड होत आहे...' : '—'}
                  </p>

                  <p className="text-xs text-gray-600 font-medium">
                    एकूण देणगी
                  </p>
                </div>

              </div>

              {/* Donation Count */}
              <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-4 flex items-center gap-3">

                <div className="p-2.5 bg-purple-100 text-purple-700 rounded-lg">
                  <ReceiptText className="w-6 h-6" />
                </div>

                <div>
                  <p className="text-xl font-bold text-purple-900">
                    {activeTab === 'type'
                      ? typeReport
                        ? Number(typeReport.totalReceipts).toLocaleString('en-IN')
                        : typeLoading ? 'लोड होत आहे...' : '—'
                      : activeTab === 'yearly'
                        ? yearlyReport
                          ? yearlyReport.totalReceipts.toLocaleString('en-IN')
                          : yearlyLoading ? 'लोड होत आहे...' : '—'
                        : activeTab === 'monthly'
                          ? monthlyReport
                            ? monthlyReport.totalReceipts.toLocaleString('en-IN')
                            : monthlyLoading ? 'लोड होत आहे...' : '—'
                          : dailyReport
                            ? dailyReport.totalReceipts.toLocaleString('en-IN')
                            : dailyLoading ? 'लोड होत आहे...' : '—'}
                  </p>

                  <p className="text-xs text-gray-600 font-medium">
                    देणगी संख्या
                  </p>
                </div>

              </div>

              {/* Total Expense */}
              <div className="bg-red-50/70 border border-red-200 rounded-xl p-4 flex items-center gap-3">

                <div className="p-2.5 bg-red-100 text-red-700 rounded-lg">
                  <IndianRupee className="w-6 h-6" />
                </div>

                <div>
                  <p className="text-xl font-bold text-red-800">
                    {activeTab === 'type'
                      ? typeReport
                        ? `₹ ${Number(typeReport.totalExpenses).toLocaleString('en-IN')}`
                        : typeLoading ? 'लोड होत आहे...' : '—'
                      : activeTab === 'yearly'
                        ? yearlyReport
                          ? `₹ ${Number(yearlyReport.totalExpenses).toLocaleString('en-IN')}`
                          : yearlyLoading ? 'लोड होत आहे...' : '—'
                        : activeTab === 'monthly'
                          ? monthlyReport
                            ? `₹ ${Number(monthlyReport.totalExpenses).toLocaleString('en-IN')}`
                            : monthlyLoading ? 'लोड होत आहे...' : '—'
                          : dailyReport
                            ? `₹ ${Number(dailyReport.totalExpenses).toLocaleString('en-IN')}`
                            : dailyLoading ? 'लोड होत आहे...' : '—'}
                  </p>

                  <p className="text-xs text-gray-600 font-medium">
                    एकूण खर्च
                  </p>
                </div>

              </div>

              {/* Balance */}
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">

                <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-lg">
                  <IndianRupee className="w-6 h-6" />
                </div>

                <div>
                  <p className="text-xl font-bold text-emerald-800">
                    {activeTab === 'type'
                      ? typeReport
                        ? `₹ ${Number(typeReport.remainingBalance).toLocaleString('en-IN')}`
                        : typeLoading ? 'लोड होत आहे...' : '—'
                      : activeTab === 'yearly'
                        ? yearlyReport
                          ? `₹ ${Number(yearlyReport.remainingBalance).toLocaleString('en-IN')}`
                          : yearlyLoading ? 'लोड होत आहे...' : '—'
                        : activeTab === 'monthly'
                          ? monthlyReport
                            ? `₹ ${Number(monthlyReport.remainingBalance).toLocaleString('en-IN')}`
                            : monthlyLoading ? 'लोड होत आहे...' : '—'
                          : dailyReport
                            ? `₹ ${Number(dailyReport.remainingBalance).toLocaleString('en-IN')}`
                            : dailyLoading ? 'लोड होत आहे...' : '—'}
                  </p>

                  <p className="text-xs text-gray-600 font-medium">
                    शिल्लक रक्कम
                  </p>
                </div>

              </div>

            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">

              {/* Daily Report - Day-wise Donation vs Expense Chart */}
              {activeTab === 'daily' && (
                <div className="min-w-0 border border-gray-200 rounded-xl p-4">

                  <h3 className="font-bold text-gray-800 mb-4">
                    दिवसानुसार देणगी आणि खर्च तुलना ({selectedDate.slice(0, 7)})
                  </h3>

                  {dailyLoading ? (
                    <div className="h-[300px] flex items-center justify-center text-gray-500">
                      अहवाल लोड होत आहे...
                    </div>
                  ) : dailyError ? (
                    <div className="h-[300px] flex items-center justify-center text-red-600">
                      {dailyError}
                    </div>
                  ) : dailyReport?.dailyChartData?.length > 0 ? (

                    <div className="w-full min-w-0" style={{ height: 300 }}>

                      <ResponsiveContainer width="100%" height="100%">

                        <BarChart
                          data={dailyReport.dailyChartData}
                          margin={{
                            top: 10,
                            right: 10,
                            left: 5,
                            bottom: 5,
                          }}
                        >

                          <XAxis dataKey="day" />

                          <YAxis
                            tickFormatter={(value) => `${value / 1000}K`}
                          />

                          <Tooltip
                            formatter={(value) =>
                              `₹ ${Number(value).toLocaleString('en-IN')}`
                            }
                          />

                          <Bar
                            dataKey="donations"
                            name="एकूण देणगी"
                            fill="#E65C19"
                            radius={[4, 4, 0, 0]}
                          />

                          <Bar
                            dataKey="expenses"
                            name="एकूण खर्च"
                            fill="#22A6B3"
                            radius={[4, 4, 0, 0]}
                          />

                        </BarChart>

                      </ResponsiveContainer>

                    </div>

                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-gray-500">
                      अहवालासाठी माहिती उपलब्ध नाही.
                    </div>
                  )}

                </div>
              )}

              {/* Yearly Report - Donation vs Expense Chart */}
              {activeTab === 'yearly' && (
                <div className="min-w-0 border border-gray-200 rounded-xl p-4">

                  <h3 className="font-bold text-gray-800 mb-4">
                    वार्षिक देणगी आणि खर्च तुलना
                  </h3>

                  {yearlyLoading ? (
                    <div className="h-[300px] flex items-center justify-center text-gray-500">
                      अहवाल लोड होत आहे...
                    </div>
                  ) : yearlyError ? (
                    <div className="h-[300px] flex items-center justify-center text-red-600">
                      {yearlyError}
                    </div>
                  ) : yearlyReport?.barChartData?.length > 0 ? (

                    <div className="w-full min-w-0" style={{ height: 300 }}>

                      <ResponsiveContainer width="100%" height="100%">

                        <BarChart
                          data={yearlyReport.barChartData}
                          margin={{
                            top: 10,
                            right: 10,
                            left: 5,
                            bottom: 5,
                          }}
                        >

                          <XAxis dataKey="year" />

                          <YAxis
                            tickFormatter={(value) =>
                              `${value / 1000}K`
                            }
                          />

                          <Tooltip
                            formatter={(value) =>
                              `₹ ${Number(value).toLocaleString('en-IN')}`
                            }
                          />

                          <Bar
                            dataKey="donations"
                            name="एकूण देणगी"
                            fill="#E65C19"
                            radius={[4, 4, 0, 0]}
                          />

                          <Bar
                            dataKey="expenses"
                            name="एकूण खर्च"
                            fill="#22A6B3"
                            radius={[4, 4, 0, 0]}
                          />

                        </BarChart>

                      </ResponsiveContainer>

                    </div>

                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-gray-500">
                      अहवालासाठी माहिती उपलब्ध नाही.
                    </div>
                  )}

                </div>
              )}

              {/* Monthly Report - Day-wise Donation Chart */}
              {activeTab === 'monthly' && (
                <div className="min-w-0 border border-gray-200 rounded-xl p-4">

                  <h3 className="font-bold text-gray-800 mb-4">
                    मासिक देणगी आणि खर्च तुलना ({selectedYear})
                  </h3>

                  <div
                    className="w-full min-w-0"
                    style={{ height: 300 }}
                  >

                    <ResponsiveContainer width="100%" height="100%">

                      <BarChart
                        data={monthlyReport?.barChartData || []}
                        margin={{
                          top: 10,
                          right: 10,
                          left: 5,
                          bottom: 5,
                        }}
                      >

                        <XAxis dataKey="month" />

                        <YAxis
                          tickFormatter={(value) => `${value / 1000}K`}
                        />

                        <Tooltip
                          formatter={(value) =>
                            `₹ ${Number(value).toLocaleString('en-IN')}`
                          }
                        />

                        <Bar
                          dataKey="donations"
                          name="एकूण देणगी"
                          fill="#E65C19"
                          radius={[4, 4, 0, 0]}
                        />

                        <Bar
                          dataKey="expenses"
                          name="एकूण खर्च"
                          fill="#22A6B3"
                          radius={[4, 4, 0, 0]}
                        />

                      </BarChart>

                    </ResponsiveContainer>

                  </div>

                </div>
              )}

              {/* Monthly Donation Category Donut Chart */}
              {activeTab === 'monthly' && (
                <div className="min-w-0 border border-gray-200 rounded-xl p-4">

                  <h3 className="font-bold text-gray-800 mb-4">
                    देणगी प्रकारानुसार ({selectedMonth}/{selectedYear})
                  </h3>

                  {monthlyLoading ? (
                    <div className="h-[250px] flex items-center justify-center text-gray-500">
                      अहवाल लोड होत आहे...
                    </div>
                  ) : monthlyError ? (
                    <div className="h-[250px] flex items-center justify-center text-red-600">
                      {monthlyError}
                    </div>
                  ) : monthlyReport?.donutChartData?.length > 0 ? (

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

                      {/* Donut Chart */}
                      <div
                        className="shrink-0"
                        style={{ width: 192, height: 192 }}
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={monthlyReport.donutChartData}
                              dataKey="total"
                              nameKey="name"
                              innerRadius={45}
                              outerRadius={75}
                              paddingAngle={2}
                            >
                              {monthlyReport.donutChartData.map((entry, idx) => (
                                <Cell
                                  key={idx}
                                  fill={[
                                    '#22A6B3',
                                    '#D9822B',
                                    '#F5B041',
                                    '#E05638',
                                    '#8E44AD',
                                  ][idx % 5]}
                                />
                              ))}
                            </Pie>

                            <Tooltip
                              formatter={(value) =>
                                `₹ ${Number(value).toLocaleString('en-IN')}`
                              }
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Category Legend */}
                      <div className="flex-1 space-y-3 w-full">
                        {monthlyReport.donutChartData.map((item, idx) => (
                          <div
                            key={item.name}
                            className="flex items-center justify-between text-sm"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{
                                  backgroundColor: [
                                    '#22A6B3',
                                    '#D9822B',
                                    '#F5B041',
                                    '#E05638',
                                    '#8E44AD',
                                  ][idx % 5],
                                }}
                              />

                              <span className="text-gray-700">
                                {item.name}
                              </span>
                            </div>

                            <span className="font-bold text-gray-900">
                              ₹ {Number(item.total).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>

                    </div>

                  ) : (
                    <div className="h-[250px] flex items-center justify-center text-gray-500">
                      या महिन्यासाठी देणगी प्रकाराची माहिती उपलब्ध नाही.
                    </div>
                  )}

                </div>
              )}

              {/* Donation Category Donut Chart */}
              {activeTab === 'type' && (
                <div className="min-w-0 border border-gray-200 rounded-xl p-4">

                  <h3 className="font-bold text-gray-800 mb-4">
                    देणगी प्रकारानुसार
                  </h3>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

                    {/* Donut Chart */}
                    <div
                      className="shrink-0"
                      style={{
                        width: 192,
                        height: 192,
                      }}
                    >

                      {typeLoading ? (
                        <p className="text-center py-10 text-gray-500">
                          अहवाल लोड होत आहे...
                        </p>
                      ) : typeError ? (
                        <p className="text-center py-10 text-red-500">
                          {typeError}
                        </p>
                      ) : categoryData.length === 0 ? (
                        <p className="text-center py-10 text-gray-500">
                          या वर्षासाठी देणगी उपलब्ध नाही.
                        </p>
                      ) : (
                        // Keep your existing ResponsiveContainer and chart here
                        <ResponsiveContainer width="100%" height="100%">

                          <PieChart>

                            <Pie
                              data={categoryData}
                              dataKey="total"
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
                              formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`}
                            />

                          </PieChart>

                        </ResponsiveContainer>
                      )}
                    </div>

                    {/* Category Legend */}
                    <div className="flex-1 space-y-3 w-full">

                      {categoryData.map((item) => (

                        <div
                          key={item.name}
                          className="flex items-center justify-between text-sm"
                        >

                          <div className="flex items-center gap-2">

                            <span
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{
                                backgroundColor: item.color,
                              }}
                            />

                            <span className="text-gray-700">
                              {item.name}
                            </span>

                          </div>

                          <span className="font-bold text-gray-900">
                            ₹{Number(item.total).toLocaleString('en-IN')}
                          </span>

                        </div>

                      ))}

                    </div>

                  </div>

                </div>
              )}

            </div>

          </div>

        </main>

      </div>
    </>
  );
}
