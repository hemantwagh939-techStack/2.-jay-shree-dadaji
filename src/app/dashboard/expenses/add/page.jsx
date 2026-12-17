
'use client';

import { useState, useEffect } from 'react';
import useMarathiInput from '@/en-mrHooks/useMarathiInput';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AddExpensePage() {
    const router = useRouter();

    const [categories, setCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        expenseTitle: '',
        expenseCategory: '',
        amount: '',
        paymentMode: 'रोख',
        expenseDate: '',
        paidTo: '',
        description: '',
        receiptNumber: '',
        note: '',
    });

    // Set today's date
    useEffect(() => {
        const today = new Date().toLocaleDateString('en-CA');
        setForm((prev) => ({ ...prev, expenseDate: today }));
    }, []);

    // Marathi typing
    const expenseTitleRef = useMarathiInput(setForm, 'expenseTitle');
    const paidToRef = useMarathiInput(setForm, 'paidTo');
    const descriptionRef = useMarathiInput(setForm, 'description');
    const noteRef = useMarathiInput(setForm, 'note');

    // Fetch active expense categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setLoadingCategories(true);
                setError('');

                const response = await fetch(
                    `${API_URL}/api/expense-categories`,
                    {
                        method: 'GET',
                        credentials: 'include'
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || 'खर्चाचे प्रकार लोड करता आले नाहीत.'
                    );
                }

                const activeCategories = (data.expenseCategories || [])
                    .filter((category) => category.active);

                setCategories(activeCategories);

            } catch (err) {
                setError(err.message || 'खर्चाचे प्रकार लोड करताना चूक झाली.');
            } finally {
                setLoadingCategories(false);
            }
        };

        fetchCategories();
    }, []);

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError('');

            const response = await fetch(`${API_URL}/api/expenses`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    expenseTitle: form.expenseTitle.trim(),
                    expenseCategory: form.expenseCategory,
                    amount: Number(form.amount),
                    paymentMode: form.paymentMode,
                    expenseDate: form.expenseDate,
                    paidTo: form.paidTo.trim(),
                    description: form.description.trim(),
                    receiptNumber: form.receiptNumber.trim(),
                    note: form.note.trim()
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'खर्चाची नोंद जतन करता आली नाही.'
                );
            }

            alert('खर्चाची नोंद यशस्वीरित्या जतन झाली.');

            router.push('/dashboard/expenses');

        } catch (err) {
            setError(err.message || 'काहीतरी चूक झाली.');
        } finally {
            setSaving(false);
        }
    };

    // Common responsive input styling
    const inputClass =
        'w-full min-w-0 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500';

    // Responsive field layout
    const fieldClass =
        'grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 items-start md:items-center min-w-0';

    const labelClass =
        'font-semibold text-gray-700';

    return (
        <>
            <Header />

            <div className="flex min-h-screen min-w-0 bg-orange-50/30">
                <Sidebar />

                <main className="flex-1 min-w-0 p-2 sm:p-4 md:p-6">
                    <div className="w-full max-w-3xl min-w-0 bg-white rounded-2xl shadow-sm border border-orange-100 p-3 sm:p-4 md:p-6">

                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5 sm:mb-6">
                            नवीन खर्च नोंद
                        </h1>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-3 rounded-lg text-sm mb-5 break-words">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5 min-w-0">

                            {/* Expense Title */}
                            <div className={fieldClass}>
                                <label className={labelClass}>
                                    खर्चाचे शीर्षक <span className="text-red-600">*</span>
                                </label>

                                <input
                                    ref={expenseTitleRef}
                                    type="text"
                                    required
                                    minLength={2}
                                    maxLength={150}
                                    placeholder="उदा. Pooja Sahitya टाइप करा..."
                                    value={form.expenseTitle}
                                    onChange={(e) => setForm({
                                        ...form,
                                        expenseTitle: e.target.value
                                    })}
                                    className={`${inputClass} md:col-span-2`}
                                />
                            </div>

                            {/* Expense Category */}
                            <div className={fieldClass}>
                                <label className={labelClass}>
                                    खर्चाचा प्रकार <span className="text-red-600">*</span>
                                </label>

                                <select
                                    required
                                    value={form.expenseCategory}
                                    disabled={loadingCategories || categories.length === 0}
                                    onChange={(e) => setForm({
                                        ...form,
                                        expenseCategory: e.target.value
                                    })}
                                    className={`${inputClass} md:col-span-2 disabled:bg-gray-100`}
                                >
                                    <option value="">
                                        {loadingCategories
                                            ? 'प्रकार लोड होत आहेत...'
                                            : categories.length === 0
                                                ? 'प्रकार उपलब्ध नाहीत'
                                                : 'खर्चाचा प्रकार निवडा'}
                                    </option>

                                    {categories.map((category) => (
                                        <option key={category._id} value={category._id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Amount */}
                            <div className={fieldClass}>
                                <label className={labelClass}>
                                    रक्कम (₹) <span className="text-red-600">*</span>
                                </label>

                                <input
                                    type="number"
                                    required
                                    min="1"
                                    step="0.01"
                                    placeholder="0"
                                    value={form.amount}
                                    onChange={(e) => setForm({
                                        ...form,
                                        amount: e.target.value
                                    })}
                                    className={`${inputClass} md:col-span-2`}
                                />
                            </div>

                            {/* Payment Mode */}
                            <div className={fieldClass}>
                                <label className={labelClass}>
                                    पेमेंट पद्धत <span className="text-red-600">*</span>
                                </label>

                                <select
                                    required
                                    value={form.paymentMode}
                                    onChange={(e) => setForm({
                                        ...form,
                                        paymentMode: e.target.value
                                    })}
                                    className={`${inputClass} md:col-span-2`}
                                >
                                    <option value="रोख">रोख</option>
                                    <option value="चेक">चेक</option>
                                    <option value="ऑनलाइन">ऑनलाइन</option>
                                </select>
                            </div>

                            {/* Expense Date */}
                            <div className={fieldClass}>
                                <label className={labelClass}>
                                    दिनांक <span className="text-red-600">*</span>
                                </label>

                                <input
                                    type="date"
                                    required
                                    value={form.expenseDate}
                                    onChange={(e) => setForm({
                                        ...form,
                                        expenseDate: e.target.value
                                    })}
                                    className={`${inputClass} md:col-span-2`}
                                />
                            </div>

                            {/* Paid To */}
                            <div className={fieldClass}>
                                <label className={labelClass}>
                                    कोणाला दिले? <span className="text-red-600">*</span>
                                </label>

                                <input
                                    ref={paidToRef}
                                    type="text"
                                    required
                                    maxLength={150}
                                    placeholder="उदा. महावितरण, दुकानदार"
                                    value={form.paidTo}
                                    onChange={(e) => setForm({
                                        ...form,
                                        paidTo: e.target.value
                                    })}
                                    className={`${inputClass} md:col-span-2`}
                                />
                            </div>

                            {/* Description */}
                            <div className={`${fieldClass} md:items-start`}>
                                <label className={`${labelClass} md:pt-2`}>
                                    वर्णन
                                </label>

                                <textarea
                                    ref={descriptionRef}
                                    rows={2}
                                    maxLength={500}
                                    placeholder="खर्चाबद्दल अधिक माहिती"
                                    value={form.description}
                                    onChange={(e) => setForm({
                                        ...form,
                                        description: e.target.value
                                    })}
                                    className={`${inputClass} md:col-span-2 resize-y`}
                                />
                            </div>

                            {/* Receipt Number */}
                            <div className={fieldClass}>
                                <label className={labelClass}>
                                    पावती / बिल क्रमांक
                                </label>

                                <input
                                    type="text"
                                    maxLength={100}
                                    placeholder="उदा. BILL-001"
                                    value={form.receiptNumber}
                                    onChange={(e) => setForm({
                                        ...form,
                                        receiptNumber: e.target.value
                                    })}
                                    className={`${inputClass} md:col-span-2`}
                                />
                            </div>

                            {/* Note */}
                            <div className={`${fieldClass} md:items-start`}>
                                <label className={`${labelClass} md:pt-2`}>
                                    शेरा
                                </label>

                                <textarea
                                    ref={noteRef}
                                    rows={3}
                                    maxLength={500}
                                    value={form.note}
                                    onChange={(e) => setForm({
                                        ...form,
                                        note: e.target.value
                                    })}
                                    className={`${inputClass} md:col-span-2 resize-y`}
                                />
                            </div>

                            {/* Buttons */}
                            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-gray-100">

                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    disabled={saving}
                                    className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold cursor-pointer disabled:opacity-50"
                                >
                                    रद्द करा
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving || loadingCategories || categories.length === 0}
                                    className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#E65C19] hover:bg-[#cc4e12] text-white font-semibold shadow cursor-pointer disabled:opacity-50"
                                >
                                    {saving ? 'जतन होत आहे...' : 'जतन करा'}
                                </button>

                            </div>

                        </form>
                    </div>
                </main>
            </div>
        </>
    );
}
