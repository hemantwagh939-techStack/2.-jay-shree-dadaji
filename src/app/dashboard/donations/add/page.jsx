
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserPlus, Receipt } from 'lucide-react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const getTodayDate = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    return new Date(today.getTime() - offset * 60000)
        .toISOString()
        .split('T')[0];
};

export default function AddDonationPage() {
    const router = useRouter();

    const [devotees, setDevotees] = useState([]);
    const [donationTypes, setDonationTypes] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        devoteeId: '',
        donationType: '',
        amount: '',
        paymentMode: 'UPI',
        transactionId: '',
        date: getTodayDate(),
    });

    // Fetch devotees and active donation types
    useEffect(() => {
        const fetchFormData = async () => {
            try {
                setLoading(true);
                setError('');

                const [devoteeResponse, typeResponse] = await Promise.all([
                    fetch(`${API_URL}/api/devotees`, {
                        credentials: 'include'
                    }),
                    fetch(`${API_URL}/api/donation-types`, {
                        credentials: 'include'
                    })
                ]);

                const devoteeData = await devoteeResponse.json();
                const typeData = await typeResponse.json();

                if (!devoteeResponse.ok || !devoteeData.success) {
                    throw new Error(
                        devoteeData.message || 'भक्तांची माहिती मिळवता आली नाही.'
                    );
                }

                if (!typeResponse.ok || !typeData.success) {
                    throw new Error(
                        typeData.message || 'देणगी प्रकार मिळवता आले नाहीत.'
                    );
                }

                const devoteeList = devoteeData.devotees || [];
                const activeTypes = (typeData.donationTypes || [])
                    .filter((item) => item.active);

                setDevotees(devoteeList);
                setDonationTypes(activeTypes);

                setForm((prev) => ({
                    ...prev,
                    devoteeId: prev.devoteeId || devoteeList[0]?._id || '',
                    donationType: prev.donationType || activeTypes[0]?._id || ''
                }));

            } catch (err) {
                setError(err.message || 'माहिती लोड करताना त्रुटी आली.');
            } finally {
                setLoading(false);
            }
        };

        fetchFormData();
    }, []);

    // Submit donation
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError('');

            if (!form.devoteeId || !form.donationType) {
                throw new Error('कृपया भक्त आणि देणगी प्रकार निवडा.');
            }

            if (!form.amount || Number(form.amount) <= 0) {
                throw new Error('कृपया योग्य देणगी रक्कम भरा.');
            }

            const response = await fetch(`${API_URL}/api/donations`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    devotee: form.devoteeId,
                    donationType: form.donationType,
                    amount: Number(form.amount),
                    paymentMode: form.paymentMode,
                    transactionId: form.transactionId.trim(),
                    donationDate: form.date
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'देणगी नोंदवता आली नाही.'
                );
            }

            if (!data.donation?._id) {
                throw new Error('देणगी जतन झाली, परंतु पावतीची माहिती मिळाली नाही.');
            }

            // Reset form after successful donation
            setForm({
                devoteeId: devotees[0]?._id || '',
                donationType: donationTypes[0]?._id || '',
                amount: '',
                paymentMode: 'UPI',
                transactionId: '',
                date: getTodayDate(),
            });

            // Open receipt using the actual MongoDB donation ID
            router.push(
                `/dashboard/donations/print?id=${encodeURIComponent(data.donation._id)}`
            );

        } catch (err) {
            setError(err.message || 'काहीतरी चूक झाली.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <Header />

            <div className="flex min-h-screen bg-orange-50/30">
                <Sidebar />

                <main className="flex-1 min-w-0 p-4 md:p-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 max-w-4xl">

                        <h1 className="text-2xl font-bold text-gray-900 mb-6">
                            नवीन देणगी नोंदणी
                        </h1>

                        {error && (
                            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {loading ? (
                            <div className="py-10 text-center text-gray-500">
                                माहिती लोड होत आहे...
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">

                                {/* Devotee Select + Quick Add */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                    <label className="font-semibold text-gray-700">
                                        भक्ताचे नाव <span className="text-red-600">*</span>
                                    </label>

                                    <div className="md:col-span-2 flex flex-wrap sm:flex-nowrap gap-3">
                                        <select
                                            required
                                            value={form.devoteeId}
                                            onChange={(e) =>
                                                setForm({ ...form, devoteeId: e.target.value })
                                            }
                                            className="flex-1 border border-gray-300 rounded-lg px-3.5 py-2.5 bg-white focus:border-orange-500 focus:outline-none"
                                        >
                                            <option value="">भक्त निवडा</option>

                                            {devotees.map((devotee) => (
                                                <option key={devotee._id} value={devotee._id}>
                                                    {devotee.fullName} ({devotee.mobile})
                                                </option>
                                            ))}
                                        </select>

                                        <Link
                                            href="/dashboard/devotees/add"
                                            className="inline-flex items-center gap-1.5 bg-[#E65C19] hover:bg-[#cc4e12] text-white px-4 py-2.5 rounded-lg font-semibold text-sm shrink-0"
                                        >
                                            <UserPlus className="w-4 h-4" />
                                            + नवीन भक्त
                                        </Link>
                                    </div>
                                </div>

                                {/* Donation Type */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                    <label className="font-semibold text-gray-700">
                                        देणगी प्रकार <span className="text-red-600">*</span>
                                    </label>

                                    <select
                                        required
                                        value={form.donationType}
                                        onChange={(e) =>
                                            setForm({ ...form, donationType: e.target.value })
                                        }
                                        className="md:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 bg-white focus:border-orange-500 focus:outline-none"
                                    >
                                        <option value="">देणगी प्रकार निवडा</option>

                                        {donationTypes.map((type) => (
                                            <option key={type._id} value={type._id}>
                                                {type.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Amount */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                    <label className="font-semibold text-gray-700">
                                        देणगी रक्कम (₹) <span className="text-red-600">*</span>
                                    </label>

                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        step="0.01"
                                        value={form.amount}
                                        onChange={(e) =>
                                            setForm({ ...form, amount: e.target.value })
                                        }
                                        className="md:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:border-orange-500 focus:outline-none"
                                        placeholder="देणगी रक्कम भरा"
                                    />
                                </div>

                                {/* Payment Mode */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                    <label className="font-semibold text-gray-700">
                                        पेमेंट पद्धत <span className="text-red-600">*</span>
                                    </label>

                                    <div className="md:col-span-2 flex flex-wrap gap-6">
                                        {['रोख', 'UPI', 'चेक', 'बँक हस्तांतरण'].map((mode) => (
                                            <label
                                                key={mode}
                                                className="flex items-center gap-2 cursor-pointer text-gray-800"
                                            >
                                                <input
                                                    type="radio"
                                                    name="paymentMode"
                                                    value={mode}
                                                    checked={form.paymentMode === mode}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            paymentMode: e.target.value
                                                        })
                                                    }
                                                    className="text-orange-600 focus:ring-orange-500"
                                                />
                                                <span>{mode}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Transaction Reference */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                    <label className="font-semibold text-gray-700">
                                        व्यवहार क्रमांक (UPI/चेक/बँक)
                                    </label>

                                    <input
                                        type="text"
                                        value={form.transactionId}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                transactionId: e.target.value
                                            })
                                        }
                                        className="md:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:border-orange-500 focus:outline-none"
                                        placeholder="व्यवहार क्रमांक भरा"
                                    />
                                </div>

                                {/* Date */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                    <label className="font-semibold text-gray-700">
                                        देणगी दिनांक <span className="text-red-600">*</span>
                                    </label>

                                    <input
                                        type="date"
                                        required
                                        value={form.date}
                                        onChange={(e) =>
                                            setForm({ ...form, date: e.target.value })
                                        }
                                        className="md:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:border-orange-500 focus:outline-none"
                                    />
                                </div>

                                {/* Actions */}
                                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">

                                    <button
                                        type="button"
                                        onClick={() => router.back()}
                                        disabled={saving}
                                        className="px-6 py-2.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold cursor-pointer disabled:opacity-50"
                                    >
                                        रद्द करा
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={
                                            saving ||
                                            devotees.length === 0 ||
                                            donationTypes.length === 0
                                        }
                                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#E65C19] hover:bg-[#cc4e12] text-white font-semibold shadow cursor-pointer disabled:opacity-50"
                                    >
                                        <Receipt className="w-4 h-4" />
                                        {saving
                                            ? 'नोंदणी होत आहे...'
                                            : 'देणगी नोंदवा आणि पावती तयार करा'}
                                    </button>

                                </div>

                                {devotees.length === 0 && (
                                    <p className="text-red-600 text-sm text-right">
                                        प्रथम भक्ताची नोंदणी करा.
                                    </p>
                                )}

                                {donationTypes.length === 0 && (
                                    <p className="text-red-600 text-sm text-right">
                                        कोणताही सक्रिय देणगी प्रकार उपलब्ध नाही.
                                    </p>
                                )}

                            </form>
                        )}
                    </div>
                </main>
            </div>
        </>
    );
}
