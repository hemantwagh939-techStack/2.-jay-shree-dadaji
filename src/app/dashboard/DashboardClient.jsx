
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

import { IndianRupee, ReceiptText, UserGroup } from 'lucide-react';

export default function DashboardClient() {

  // Monthly Donation Data
  const monthlyData = [
    { month: 'जाने..', amount: 22000 },
    { month: 'फेब्रु..', amount: 23000 },
    { month: 'मार्च', amount: 24000 },
    { month: 'एप्रिल', amount: 55000 },
    { month: 'मे', amount: 77000 },
    { month: 'जून', amount: 72000 },
    { month: 'जुलै', amount: 41000 },
    { month: 'ऑग', amount: 25000 },
    { month: 'सप्टें', amount: 34000 },
    { month: 'ऑक्टो', amount: 42000 },
    { month: 'नोव्हें', amount: 44000 },
    { month: 'डिसेंबर', amount: 45000 },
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
                डॅशबोर्ड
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

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">

              {/* Total Donation */}
              <div className="bg-green-50/70 border border-green-200 rounded-xl p-4 flex items-center gap-3">

                <div className="p-2.5 bg-green-100 text-green-700 rounded-lg">
                  <IndianRupee className="w-6 h-6" />
                </div>

                <div>
                  <p className="text-xl font-bold text-green-800">
                    ₹ 12,75,000
                  </p>

                  <p className="text-xs text-gray-600 font-medium">
                    एकूण देणगी
                  </p>
                </div>

              </div>

              {/* People Count */}
              <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-4 flex items-center gap-3">

                <div className="p-2.5 bg-purple-100 text-purple-700 rounded-lg">
                  <ReceiptText className="w-6 h-6" />
                </div>

                <div>
                  <p className="text-xl font-bold text-purple-900">
                    3,248
                  </p>

                  <p className="text-xs text-gray-600 font-medium">
                    एकूण  पावत्या
                  </p>
                </div>

              </div>

              {/* Total bills */}
              <div className="bg-red-50/70 border border-red-200 rounded-xl p-4 flex items-center gap-3">

                <div className="p-2.5 bg-red-100 text-red-700 rounded-lg">
                  < UserGroup className="w-6 h-6" />
                </div>

                <div>
                  <p className="text-xl font-bold text-red-800">
                    2,986
                  </p>

                  <p className="text-xs text-gray-600 font-medium">
                    एकूण भक्त
                  </p>
                </div>

              </div>

            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">

              {/* Daily Bar Chart */}
              <div className="min-w-0 border border-gray-200 rounded-xl p-4">

                <h3 className="font-bold text-gray-800 mb-4">
                  दैनंदिन देणगी (17 नोव्हेंबर 2026)
                </h3>

                <div
                  className="w-full min-w-0"
                  style={{ height: 300 }}
                >

                  <ResponsiveContainer width="100%" height="100%">

                    <BarChart
                      data={monthlyData}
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
