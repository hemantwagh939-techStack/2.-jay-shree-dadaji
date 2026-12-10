'use client';

import { useState } from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

export default function AddExpensePage() {
    const router = useRouter();
    const [form, setForm] = useState({
        title: '',
        amount: '',
        date: '',
        paymentMode: 'रोख',
        notes: '',
    });

    useEffect(() => {
        const today = new Date().toLocaleDateString('en-CA');
        setForm((prev) => ({ ...prev, date: today }));
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Call expenseService.create(form) here
        router.push('/dashboard/expenses');
    };

    return (
        <>
            <Header />

            <div className="flex min-h-screen bg-orange-50/30">
                <Sidebar />

                <main className="flex-1 min-w-0 p-4 md:p-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 max-w-3xl">
                        <h1 className="text-2xl font-bold text-gray-900 mb-6">नवीन खर्च नोंद</h1>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                <label className="font-semibold text-gray-700">
                                    खर्चाचे शीर्षक <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="उदा. वीज बिल, पूजा साहित्य"
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    className="md:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                <label className="font-semibold text-gray-700">
                                    रक्कम (₹) <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="number"
                                    required
                                    placeholder="0"
                                    value={form.amount}
                                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                                    className="md:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                <label className="font-semibold text-gray-700">
                                    दिनांक <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="date"
                                    required
                                    value={form.date}
                                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                                    className="md:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                                <label className="font-semibold text-gray-700 pt-2">तपशील / शेरा</label>
                                <textarea
                                    rows={3}
                                    value={form.notes}
                                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                    className="md:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="px-6 py-2.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold cursor-pointer"
                                >
                                    रद्द करा
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 rounded-lg bg-[#E65C19] hover:bg-[#cc4e12] text-white font-semibold shadow cursor-pointer"
                                >
                                    जतन करा
                                </button>
                            </div>
                        </form>
                    </div>
                </main>
            </div>
        </>
    );
}