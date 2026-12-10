'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Plus, Pencil, Trash2 } from 'lucide-react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

const initialExpenses = [
    { id: 1, title: 'वीज बिल', amount: 12500, date: '2026-11-10', displayDate: '10-11-2026' },
    { id: 2, title: 'स्वच्छता साहित्य', amount: 3200, date: '2026-11-08', displayDate: '08-11-2026' },
    { id: 3, title: 'फुले व पूजा साहित्य', amount: 5800, date: '2026-11-06', displayDate: '06-11-2026' },
    { id: 4, title: 'उत्सव साहित्य', amount: 25000, date: '2026-11-06', displayDate: '06-11-2026' },
    { id: 5, title: 'उत्सव मंडप', amount: 15000, date: '2026-11-03', displayDate: '03-11-2026' },
];

export default function ExpensesPage() {
    const [expenses, setExpenses] = useState(initialExpenses);
    const [search, setSearch] = useState('');
    const [dateFilter, setDateFilter] = useState('');

    const filteredExpenses = expenses.filter((item) => {
        const matchesTitle = item.title.includes(search);
        const matchesDate = dateFilter ? item.date === dateFilter : true;
        return matchesTitle && matchesDate;
    });

    const handleDelete = (id) => {
        setExpenses(expenses.filter((e) => e.id !== id));
    };

    return (
     <>
            <Header />

            <div className="flex min-h-screen bg-orange-50/30">
                <Sidebar />

                <main className="flex-1 min-w-0 p-4 md:p-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 space-y-5">
                        {/* Header */}
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <h1 className="text-2xl font-bold text-gray-900">खर्च व्यवस्थापन</h1>
                            <Link
                                href="/dashboard/expenses/add"
                                className="inline-flex items-center gap-2 bg-[#E65C19] hover:bg-[#cc4e12] text-white px-4 py-2.5 rounded-lg font-semibold text-sm shadow"
                            >
                                <Plus className="w-4 h-4" /> नवीन खर्च नोंद
                            </Link>
                        </div>

                        {/* Filter Bar */}
                        <div className="flex flex-wrap gap-3">
                            <div className="relative flex-1 min-w-[240px]">
                                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="खर्चाचे शीर्षक शोधा..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-xl pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                                />
                            </div>
                            <input
                                type="date"
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className="border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-gray-700 focus:outline-none focus:border-orange-500"
                            />
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto border border-orange-100 rounded-xl">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#FBECE0] text-gray-800 text-sm font-bold">
                                        <th className="py-3 px-4">क्र.</th>
                                        <th className="py-3 px-4">खर्चाचे शीर्षक</th>
                                        <th className="py-3 px-4">रक्कम (₹)</th>
                                        <th className="py-3 px-4">दिनांक</th>
                                        <th className="py-3 px-4 text-center">कार्यवाही</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-sm">
                                    {filteredExpenses.map((item, idx) => (
                                        <tr key={item.id} className="hover:bg-orange-50/40">
                                            <td className="py-3 px-4 font-medium">{idx + 1}</td>
                                            <td className="py-3 px-4 font-semibold text-gray-900">{item.title}</td>
                                            <td className="py-3 px-4 font-bold text-gray-900">
                                                {item.amount.toLocaleString('en-IN')}
                                            </td>
                                            <td className="py-3 px-4">{item.displayDate}</td>
                                            <td className="py-3 px-4 flex justify-center gap-2">
                                                <button
                                                    title="संपादित करा"
                                                    className="p-1.5 bg-orange-100 text-orange-700 rounded-md hover:bg-orange-200 cursor-pointer"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    title="हटवा"
                                                    className="p-1.5 bg-red-100 text-red-700 rounded-md hover:bg-red-200 cursor-pointer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
                </div>
           </> 
     );
}