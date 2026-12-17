
'use client';

import { useEffect, useState, useCallback } from 'react';
import useMarathiInput from '@/en-mrHooks/useMarathiInput';

import Link from 'next/link';
import { Search, Plus, Pencil, Trash2 } from 'lucide-react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';
import { useRouter } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ExpensesPage() {
    const router = useRouter();

    const [expenses, setExpenses] = useState([]);
    const [search, setSearch] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const setSearchForm = useCallback((updater) => {
        setSearch((prev) => updater({ search: prev }).search);
    }, []);

    const searchRef = useMarathiInput(setSearchForm, 'search');

    // Fetch expenses from backend
    const fetchExpenses = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(`${API_URL}/api/expenses`, {
                method: 'GET',
                credentials: 'include',
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'खर्च माहिती मिळवता आली नाही.');
            }

            setExpenses(data.expenses || []);
        } catch (error) {
            console.error('Fetch expenses error:', error);
            setError(error.message || 'काहीतरी चूक झाली.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExpenses();
    }, []);

    // Search and date filtering
    const filteredExpenses = expenses.filter((item) => {
        const matchesSearch =
            item.expenseTitle?.toLowerCase().includes(search.toLowerCase()) ||
            item.paidTo?.toLowerCase().includes(search.toLowerCase());

        const itemDate = item.expenseDate
            ? new Date(item.expenseDate).toISOString().split('T')[0]
            : '';

        const matchesDate = dateFilter
            ? itemDate === dateFilter
            : true;

        return matchesSearch && matchesDate;
    });

    // Delete expense
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'तुम्हाला हा खर्च नक्की हटवायचा आहे का?'
        );

        if (!confirmed) return;

        try {
            const response = await fetch(`${API_URL}/api/expenses/${id}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'खर्च हटवता आला नाही.');
            }

            setExpenses((prev) =>
                prev.filter((expense) => expense._id !== id)
            );

            alert('खर्च यशस्वीरित्या हटवला.');
        } catch (error) {
            console.error('Delete expense error:', error);
            alert(error.message || 'खर्च हटवताना चूक झाली.');
        }
    };

    return (
        <>
            <Header />

            <div className="flex min-h-screen min-w-0 bg-orange-50/30">
                <Sidebar />

                <main className="flex-1 min-w-0 p-2 sm:p-4 md:p-6">
                    <div className="w-full min-w-0 bg-white rounded-2xl shadow-sm border border-orange-100 p-3 sm:p-4 md:p-6 space-y-5">

                        {/* Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                                खर्च व्यवस्थापन
                            </h1>

                            <Link
                                href="/dashboard/expenses/add"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#E65C19] hover:bg-[#cc4e12] text-white px-4 py-2.5 rounded-lg font-semibold text-sm shadow"
                            >
                                <Plus className="w-4 h-4 shrink-0" />
                                नवीन खर्च नोंद
                            </Link>

                        </div>

                        {/* Filter Bar */}
                        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-3 min-w-0">

                            {/* Search */}
                            <div className="relative min-w-0">
                                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />

                                <input
                                    ref={searchRef}
                                    type="text"
                                    placeholder="खर्चाचे शीर्षक किंवा पैसे घेतलेल्या व्यक्तीचे नाव शोधा..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full min-w-0 pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500 text-sm"
                                />
                            </div>

                            {/* Date Filter */}
                            <input
                                type="date"
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className="w-full sm:w-auto min-w-0 border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-orange-500"
                            />

                        </div>

                        {/* Table */}
                        <div className="w-full min-w-0 overflow-x-auto border border-orange-100 rounded-xl">

                            <table className="w-full min-w-[650px] text-left border-collapse">

                                <thead>
                                    <tr className="bg-[#FBECE0] text-gray-800 text-sm font-bold">

                                        <th className="py-3 px-4 whitespace-nowrap">
                                            क्र.
                                        </th>

                                        <th className="py-3 px-4 whitespace-nowrap">
                                            खर्चाचे शीर्षक
                                        </th>

                                        <th className="py-3 px-4 whitespace-nowrap">
                                            रक्कम (₹)
                                        </th>

                                        <th className="py-3 px-4 whitespace-nowrap">
                                            दिनांक
                                        </th>

                                        <th className="py-3 px-4 text-center whitespace-nowrap">
                                            कार्यवाही
                                        </th>

                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100 text-sm">

                                    {loading ? (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="py-8 px-4 text-center text-gray-500"
                                            >
                                                खर्च माहिती लोड होत आहे...
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="py-8 px-4 text-center text-red-600"
                                            >
                                                {error}
                                            </td>
                                        </tr>
                                    ) : filteredExpenses.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="py-8 px-4 text-center text-gray-500"
                                            >
                                                कोणताही खर्च आढळला नाही.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredExpenses.map((item, idx) => (
                                            <tr
                                                key={item._id}
                                                className="hover:bg-orange-50/40"
                                            >

                                                <td className="py-3 px-4 font-medium">
                                                    {idx + 1}
                                                </td>

                                                <td className="py-3 px-4 font-semibold text-gray-900">
                                                    {item.expenseTitle}
                                                </td>

                                                <td className="py-3 px-4 font-bold text-gray-900 whitespace-nowrap">
                                                    {Number(item.amount).toLocaleString('en-IN')}
                                                </td>

                                                <td className="py-3 px-4 whitespace-nowrap">
                                                    {item.expenseDate
                                                        ? new Date(item.expenseDate).toLocaleDateString('en-GB')
                                                        : '-'}
                                                </td>

                                                <td className="py-3 px-4">
                                                    <div className="flex justify-center gap-2">

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                router.push(`/dashboard/expenses/${item._id}`)
                                                            }
                                                            title="संपादित करा"
                                                            className="p-1.5 bg-orange-100 text-orange-700 rounded-md hover:bg-orange-200 cursor-pointer shrink-0"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(item._id)}
                                                            title="हटवा"
                                                            className="p-1.5 bg-red-100 text-red-700 rounded-md hover:bg-red-200 cursor-pointer shrink-0"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>

                                                    </div>
                                                </td>

                                            </tr>
                                        ))
                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>
                </main>
            </div>
        </>
    );
}
