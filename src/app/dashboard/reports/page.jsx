
'use client';

import { useState } from 'react';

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

  // Daily Donation Data
  const dailyData = [
    { day: '01', amount: 22000 },
    { day: '05', amount: 21000 },
    { day: '09', amount: 25000 },
    { day: '13', amount: 34000 },
    { day: '17', amount: 48000 },
    { day: '21', amount: 44000 },
    { day: '25', amount: 52000 },
    { day: '29', amount: 75000 },
  ];

  // Donation Category Data
  const categoryData = [
    { name: 'सामान्य देणगी', value: 46, color: '#22A6B3' },
    { name: 'अन्नदान', value: 20, color: '#D9822B' },
    { name: 'अभिषेक', value: 14, color: '#F5B041' },
    { name: 'मंदिर बांधकाम', value: 12, color: '#E05638' },
    { name: 'उत्सव देणगी', value: 8, color: '#8E44AD' },
  ];

  const [activeTab, setActiveTab] = useState('monthly');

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

                <span className="text-sm font-medium text-gray-600">
                  महिना:
                </span>

                <select className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white">
                  <option>नोव्हेंबर 2026</option>
                  <option>ऑक्टोबर 2026</option>
                </select>

              </div>
            </div>

            {/* Report Tabs */}
            <div className="flex flex-wrap gap-3">

              {tabs.map((tab) => (

                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#E65C19] text-white shadow'
                      : 'bg-gray-100 text-gray-700 hover:bg-orange-50'
                  }`}
                >
                  {tab.label}
                </button>

              ))}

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
                    ₹ 7,35,000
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
                    1,248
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
                    ₹ 5,95,000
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
                    ₹ 1,40,000
                  </p>

                  <p className="text-xs text-gray-600 font-medium">
                    शिल्लक रक्कम
                  </p>
                </div>

              </div>

            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">

              {/* Daily Bar Chart */}
              <div className="min-w-0 border border-gray-200 rounded-xl p-4">

                <h3 className="font-bold text-gray-800 mb-4">
                  दैनंदिन देणगी (नोव्हेंबर 2026)
                </h3>

                <div
                  className="w-full min-w-0"
                  style={{ height: 300 }}
                >

                  <ResponsiveContainer width="100%" height="100%">

                    <BarChart
                      data={dailyData}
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
                        dataKey="amount"
                        fill="#E65C19"
                        radius={[4, 4, 0, 0]}
                      />

                    </BarChart>

                  </ResponsiveContainer>

                </div>

              </div>

              {/* Donation Category Donut Chart */}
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
                          formatter={(value) => `${value}%`}
                        />

                      </PieChart>

                    </ResponsiveContainer>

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
                          {item.value}%
                        </span>

                      </div>

                    ))}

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
