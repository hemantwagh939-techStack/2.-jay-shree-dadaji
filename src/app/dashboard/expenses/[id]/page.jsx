
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';
import useMarathiInput from '@/en-mrHooks/useMarathiInput';

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function EditExpensePage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id;

    const fieldClass =
        'w-full min-w-0 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500';

    const fieldLayout =
        'grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 items-start md:items-center min-w-0';

    const labelClass = 'font-semibold text-gray-700';

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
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

    // Marathi typing hooks
    const expenseTitleRef = useMarathiInput(setForm, 'expenseTitle');
    const paidToRef = useMarathiInput(setForm, 'paidTo');
    const descriptionRef = useMarathiInput(setForm, 'description');
    const noteRef = useMarathiInput(setForm, 'note');

    // Fetch expense and categories
    useEffect(() => {
        if (!id) return;

        const fetchData = async () => {
            try {
                setLoading(true);
                setError('');

                const [expenseResponse, categoryResponse] =
                    await Promise.all([
                        fetch(`${API_URL}/api/expenses/${id}`, {
                            credentials: 'include',
                        }),
                        fetch(`${API_URL}/api/expense-categories`, {
                            credentials: 'include',
                        }),
                    ]);

                const expenseData = await expenseResponse.json();
                const categoryData = await categoryResponse.json();

                if (!expenseResponse.ok || !expenseData.success) {
                    throw new Error(
                        expenseData.message ||
                        'खर्चाची माहिती मिळाली नाही.'
                    );
                }

                if (!categoryResponse.ok || !categoryData.success) {
                    throw new Error(
                        categoryData.message ||
                        'खर्चाचे प्रकार लोड करता आले नाहीत.'
                    );
                }

                const expense = expenseData.expense;

                setCategories(categoryData.expenseCategories || []);

                setForm({
                    expenseTitle: expense.expenseTitle || '',
                    expenseCategory:
                        expense.expenseCategory?._id ||
                        expense.expenseCategory || '',
                    amount: expense.amount?.toString() || '',
                    paymentMode: expense.paymentMode || 'रोख',
                    expenseDate: expense.expenseDate
                        ? new Date(expense.expenseDate)
                            .toLocaleDateString('en-CA')
                        : '',
                    paidTo: expense.paidTo || '',
                    description: expense.description || '',
                    receiptNumber: expense.receiptNumber || '',
                    note: expense.note || '',
                });

            } catch (err) {
                console.error('Fetch expense error:', err);
                setError(
                    err.message || 'खर्चाची माहिती लोड करताना चूक झाली.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    // Update expense
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            !form.expenseTitle.trim() ||
            !form.expenseCategory ||
            !form.amount ||
            !form.expenseDate ||
            !form.paidTo.trim()
        ) {
            setError('कृपया सर्व आवश्यक माहिती भरा.');
            return;
        }

        if (
            !Number.isFinite(Number(form.amount)) ||
            Number(form.amount) <= 0
        ) {
            setError('कृपया योग्य रक्कम टाका.');
            return;
        }

        try {
            setSaving(true);
            setError('');

            const response = await fetch(
                `${API_URL}/api/expenses/${id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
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
                        note: form.note.trim(),
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message ||
                    'खर्चाची माहिती अपडेट करता आली नाही.'
                );
            }

            alert('खर्चाची माहिती यशस्वीरित्या अपडेट झाली.');

            router.push('/dashboard/expenses');
            router.refresh();

        } catch (err) {
            console.error('Update expense error:', err);
            setError(err.message || 'खर्च अपडेट करताना चूक झाली.');
        } finally {
            setSaving(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <>
                <Header />

                <div className="flex min-h-screen min-w-0 bg-orange-50/30">
                    <Sidebar />

                    <main className="flex-1 min-w-0 p-3 sm:p-4 md:p-6">
                        <div className="text-gray-600">
                            खर्चाची माहिती लोड होत आहे...
                        </div>
                    </main>
                </div>
            </>
        );
    }

    return (
        <>
            <Header />

            <div className="flex min-h-screen min-w-0 bg-orange-50/30">
                <Sidebar />

                <main className="flex-1 min-w-0 p-2 sm:p-4 md:p-6">
                    <div className="w-full max-w-3xl min-w-0 bg-white rounded-2xl shadow-sm border border-orange-100 p-3 sm:p-4 md:p-6">

                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5 sm:mb-6">
                            खर्चाची माहिती संपादित करा
                        </h1>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-3 rounded-lg text-sm mb-5 break-words">
                                {error}
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5 min-w-0"
                        >

                            {/* Expense Title */}
                            <div className={fieldLayout}>
                                <label className={labelClass}>
                                    खर्चाचे शीर्षक *
                                </label>

                                <input
                                    ref={expenseTitleRef}
                                    type="text"
                                    required
                                    minLength={2}
                                    maxLength={150}
                                    value={form.expenseTitle}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            expenseTitle: e.target.value,
                                        })
                                    }
                                    className={`md:col-span-2 ${fieldClass}`}
                                />
                            </div>

                            {/* Expense Category */}
                            <div className={fieldLayout}>
                                <label className={labelClass}>
                                    खर्चाचा प्रकार *
                                </label>

                                <select
                                    required
                                    value={form.expenseCategory}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            expenseCategory: e.target.value,
                                        })
                                    }
                                    className={`md:col-span-2 ${fieldClass}`}
                                >
                                    <option value="">
                                        खर्चाचा प्रकार निवडा
                                    </option>

                                    {categories.map((category) => (
                                        <option
                                            key={category._id}
                                            value={category._id}
                                        >
                                            {category.name}
                                            {!category.active
                                                ? ' (निष्क्रिय)'
                                                : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Amount */}
                            <div className={fieldLayout}>
                                <label className={labelClass}>
                                    रक्कम (₹) *
                                </label>

                                <input
                                    type="number"
                                    required
                                    min="1"
                                    step="0.01"
                                    value={form.amount}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            amount: e.target.value,
                                        })
                                    }
                                    className={`md:col-span-2 ${fieldClass}`}
                                />
                            </div>

                            {/* Payment Mode */}
                            <div className={fieldLayout}>
                                <label className={labelClass}>
                                    पेमेंट पद्धत *
                                </label>

                                <select
                                    required
                                    value={form.paymentMode}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            paymentMode: e.target.value,
                                        })
                                    }
                                    className={`md:col-span-2 ${fieldClass}`}
                                >
                                    <option value="रोख">रोख</option>
                                    <option value="UPI">UPI</option>
                                    <option value="बँक हस्तांतरण">
                                        बँक हस्तांतरण
                                    </option>
                                    <option value="चेक">चेक</option>
                                </select>
                            </div>

                            {/* Expense Date */}
                            <div className={fieldLayout}>
                                <label className={labelClass}>
                                    दिनांक *
                                </label>

                                <input
                                    type="date"
                                    required
                                    value={form.expenseDate}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            expenseDate: e.target.value,
                                        })
                                    }
                                    className={`md:col-span-2 ${fieldClass}`}
                                />
                            </div>

                            {/* Paid To */}
                            <div className={fieldLayout}>
                                <label className={labelClass}>
                                    कोणाला दिले? *
                                </label>

                                <input
                                    ref={paidToRef}
                                    type="text"
                                    required
                                    maxLength={150}
                                    value={form.paidTo}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            paidTo: e.target.value,
                                        })
                                    }
                                    className={`md:col-span-2 ${fieldClass}`}
                                />
                            </div>

                            {/* Description */}
                            <div className={`${fieldLayout} md:items-start`}>
                                <label className={`${labelClass} md:pt-2`}>
                                    वर्णन
                                </label>

                                <textarea
                                    ref={descriptionRef}
                                    rows={2}
                                    maxLength={500}
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            description: e.target.value,
                                        })
                                    }
                                    className={`md:col-span-2 ${fieldClass} resize-y`}
                                />
                            </div>

                            {/* Receipt Number */}
                            <div className={fieldLayout}>
                                <label className={labelClass}>
                                    पावती / बिल क्रमांक
                                </label>

                                <input
                                    type="text"
                                    maxLength={100}
                                    value={form.receiptNumber}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            receiptNumber: e.target.value,
                                        })
                                    }
                                    className={`md:col-span-2 ${fieldClass}`}
                                />
                            </div>

                            {/* Note */}
                            <div className={`${fieldLayout} md:items-start`}>
                                <label className={`${labelClass} md:pt-2`}>
                                    शेरा
                                </label>

                                <textarea
                                    ref={noteRef}
                                    rows={3}
                                    maxLength={500}
                                    value={form.note}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            note: e.target.value,
                                        })
                                    }
                                    className={`md:col-span-2 ${fieldClass} resize-y`}
                                />
                            </div>

                            {/* Buttons */}
                            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-gray-100">

                                <button
                                    type="button"
                                    onClick={() =>
                                        router.push('/dashboard/expenses')
                                    }
                                    disabled={saving}
                                    className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold cursor-pointer disabled:opacity-50"
                                >
                                    रद्द करा
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#E65C19] hover:bg-[#cc4e12] text-white font-semibold shadow cursor-pointer disabled:opacity-50"
                                >
                                    {saving
                                        ? 'अपडेट होत आहे...'
                                        : 'बदल जतन करा'}
                                </button>

                            </div>

                        </form>
                    </div>
                </main>
            </div>
        </>
    );
}
