
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import * as XLSX from 'xlsx';
import {
    Search,
    FileSpreadsheet,
    Eye,
    Printer,
    RefreshCw,
    Ban,
    X,
} from 'lucide-react';

import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const formatDate = (date) => {
    if (!date) return '';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return '';

    return parsedDate.toLocaleDateString('en-CA', {
        timeZone: 'Asia/Kolkata',
    });
};

const formatDisplayDate = (date) => {
    if (!date) return '';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return '';

    return parsedDate.toLocaleDateString('en-GB', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).replaceAll('/', '-');
};

export default function DonationsHistoryPage() {
    const [donations, setDonations] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedDate, setSelectedDate] = useState('');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Cancellation states
    const [selectedDonation, setSelectedDonation] = useState(null);
    const [cancellationReason, setCancellationReason] = useState('');
    const [cancelling, setCancelling] = useState(false);
    const [cancelError, setCancelError] = useState('');

    // Fetch actual donations from MongoDB
    const fetchDonations = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(`${API_URL}/api/donations`, {
                method: 'GET',
                credentials: 'include',
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'देणगी इतिहास मिळवता आला नाही.'
                );
            }

            setDonations(data.donations || []);

        } catch (err) {
            setError(err.message || 'काहीतरी चूक झाली.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDonations();
    }, []);

    // Search and date filtering
    const filteredDonations = useMemo(() => {
        return donations.filter((item) => {
            const devoteeName = item.devotee?.fullName || '';
            const receiptNo = item.receiptNo || '';

            const searchValue = search.trim().toLowerCase();

            const matchesSearch =
                devoteeName.toLowerCase().includes(searchValue) ||
                receiptNo.toLowerCase().includes(searchValue);

            const donationDate = formatDate(item.donationDate);

            const matchesDate = selectedDate
                ? donationDate === selectedDate
                : true;

            return matchesSearch && matchesDate;
        });
    }, [donations, search, selectedDate]);

    // Excel export
    const handleExcelExport = () => {
        if (filteredDonations.length === 0) return;

        const exportData = filteredDonations.map((d, index) => ({
            'क्र.': index + 1,
            'पावती क्रमांक': d.receiptNo,
            'भक्ताचे नाव': d.devotee?.fullName || '',
            'मोबाईल क्रमांक': d.devotee?.mobile || '',
            'देणगी प्रकार': d.donationType?.name || '',
            'रक्कम (₹)': d.amount,
            'पेमेंट पद्धत': d.paymentMode,
            'व्यवहार क्रमांक': d.transactionId || '',
            'दिनांक': formatDisplayDate(d.donationDate),
            'स्थिती': d.status || 'Active',
            'रद्द करण्याचे कारण': d.cancellationReason || '',
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            'देणगी इतिहास'
        );

        XLSX.writeFile(
            workbook,
            'Jay_Shree_Dadaji_Donations.xlsx'
        );
    };

    const getReceiptUrl = (id) =>
        `/dashboard/donations/print?id=${encodeURIComponent(id)}`;

    // Open cancellation modal
    const openCancelModal = (donation) => {
        setSelectedDonation(donation);
        setCancellationReason('');
        setCancelError('');
    };

    // Close cancellation modal
    const closeCancelModal = () => {
        if (cancelling) return;

        setSelectedDonation(null);
        setCancellationReason('');
        setCancelError('');
    };

    // Cancel donation API
    const handleCancelDonation = async () => {
        if (!selectedDonation) return;

        const reason = cancellationReason.trim();

        if (!reason) {
            setCancelError('कृपया देणगी रद्द करण्याचे कारण लिहा.');
            return;
        }

        const confirmed = window.confirm(
            `तुम्हाला पावती ${selectedDonation.receiptNo} रद्द करायची आहे का?`
        );

        if (!confirmed) return;

        try {
            setCancelling(true);
            setCancelError('');

            const response = await fetch(
                `${API_URL}/api/donations/${selectedDonation._id}/cancel`,
                {
                    method: 'PATCH',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        reason,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'देणगी रद्द करता आली नाही.'
                );
            }

            // Close modal and refresh donation history
            setSelectedDonation(null);
            setCancellationReason('');

            await fetchDonations();

        } catch (err) {
            setCancelError(
                err.message || 'देणगी रद्द करताना काहीतरी चूक झाली.'
            );
        } finally {
            setCancelling(false);
        }
    };

    return (
        <>
            <Header />

            <div className="flex min-h-screen bg-orange-50/30">
                <Sidebar />

                <main className="flex-1 min-w-0 p-4 md:p-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 space-y-5">

                        <h1 className="text-2xl font-bold text-gray-900">
                            देणगी इतिहास
                        </h1>

                        {/* Filter & Export Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3">

                            <div className="flex flex-wrap items-center gap-3 flex-1">

                                <div className="relative flex-1 min-w-[240px] max-w-md">
                                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

                                    <input
                                        type="text"
                                        placeholder="भक्ताचे नाव / पावती क्रमांक..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                                    />
                                </div>

                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-gray-700 focus:outline-none focus:border-orange-500"
                                />

                            </div>

                            <div className="flex items-center gap-2">

                                <button
                                    onClick={fetchDonations}
                                    disabled={loading}
                                    title="रिफ्रेश करा"
                                    className="inline-flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2.5 text-sm font-semibold text-orange-800 hover:bg-orange-100 disabled:opacity-50"
                                >
                                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                </button>

                                <button
                                    onClick={handleExcelExport}
                                    disabled={loading || filteredDonations.length === 0}
                                    className="inline-flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-800 hover:bg-green-100 disabled:opacity-50"
                                >
                                    <FileSpreadsheet className="w-4 h-4" />
                                    एक्सेल निर्यात
                                </button>

                            </div>
                        </div>

                        {/* Donation Count */}
                        {!loading && !error && (
                            <div className="text-sm text-gray-600">
                                एकूण देणग्या: <strong>{filteredDonations.length}</strong>
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                                <p>{error}</p>

                                <button
                                    onClick={fetchDonations}
                                    className="font-semibold underline"
                                >
                                    पुन्हा प्रयत्न करा
                                </button>
                            </div>
                        )}

                        {/* Donations Table */}
                        <div className="overflow-x-auto border border-orange-100 rounded-xl">

                            <table className="w-full text-left border-collapse">

                                <thead>
                                    <tr className="bg-[#FBECE0] text-gray-800 text-sm font-bold">
                                        <th className="py-3 px-4">क्र.</th>
                                        <th className="py-3 px-4">पावती क्रमांक</th>
                                        <th className="py-3 px-4">भक्ताचे नाव</th>
                                        <th className="py-3 px-4">देणगी प्रकार</th>
                                        <th className="py-3 px-4">रक्कम (₹)</th>
                                        <th className="py-3 px-4">दिनांक</th>
                                        <th className="py-3 px-4">स्थिती</th>
                                        <th className="py-3 px-4 text-center">कार्यवाही</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100 text-sm">

                                    {loading ? (
                                        <tr>
                                            <td colSpan="8" className="py-10 text-center text-gray-500">
                                                देणगी इतिहास लोड होत आहे...
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan="8" className="py-10 text-center text-gray-500">
                                                माहिती उपलब्ध नाही.
                                            </td>
                                        </tr>
                                    ) : filteredDonations.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" className="py-10 text-center text-gray-500">
                                                कोणतीही देणगी आढळली नाही.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredDonations.map((item, idx) => {
                                            const isCancelled = item.status === 'Cancelled';

                                            return (
                                                <tr
                                                    key={item._id}
                                                    className={`hover:bg-orange-50/40 ${isCancelled ? 'bg-red-50/30' : ''}`}
                                                >
                                                    <td className="py-3 px-4 font-medium">
                                                        {idx + 1}
                                                    </td>

                                                    <td className="py-3 px-4 font-semibold text-gray-800">
                                                        {item.receiptNo}
                                                    </td>

                                                    <td className="py-3 px-4 font-semibold text-gray-900">
                                                        {item.devotee?.fullName || '—'}
                                                    </td>

                                                    <td className="py-3 px-4">
                                                        {item.donationType?.name || '—'}
                                                    </td>

                                                    <td className={`py-3 px-4 font-bold ${isCancelled ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                                                        {Number(item.amount || 0).toLocaleString('en-IN')}
                                                    </td>

                                                    <td className="py-3 px-4">
                                                        {formatDisplayDate(item.donationDate)}
                                                    </td>

                                                    <td className="py-3 px-4">
                                                        {isCancelled ? (
                                                            <span
                                                                title={item.cancellationReason || 'देणगी रद्द केली आहे'}
                                                                className="inline-flex items-center rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700"
                                                            >
                                                                रद्द
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                                                सक्रिय
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="py-3 px-4">
                                                        <div className="flex justify-center gap-2">

                                                            <Link
                                                                href={getReceiptUrl(item._id)}
                                                                title="तपशील पहा"
                                                                className="p-1.5 bg-orange-100 text-orange-700 rounded-md hover:bg-orange-200"
                                                            >
                                                                <Eye className="w-4 h-4" />
                                                            </Link>

                                                            <Link
                                                                href={getReceiptUrl(item._id)}
                                                                title="पावती प्रिंट करा"
                                                                className="p-1.5 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
                                                            >
                                                                <Printer className="w-4 h-4" />
                                                            </Link>

                                                            {!isCancelled && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openCancelModal(item)}
                                                                    title="देणगी रद्द करा"
                                                                    className="p-1.5 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
                                                                >
                                                                    <Ban className="w-4 h-4" />
                                                                </button>
                                                            )}

                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}

                                </tbody>
                            </table>

                        </div>
                    </div>
                </main>
            </div>

            {/* Cancellation Modal */}
            {selectedDonation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-gray-900">
                                देणगी रद्द करा
                            </h2>

                            <button
                                type="button"
                                onClick={closeCancelModal}
                                disabled={cancelling}
                                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="mb-4 rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm">
                            <p className="text-gray-600">पावती क्रमांक</p>
                            <p className="font-bold text-gray-900">
                                {selectedDonation.receiptNo}
                            </p>

                            <p className="mt-2 text-gray-600">भक्ताचे नाव</p>
                            <p className="font-semibold text-gray-900">
                                {selectedDonation.devotee?.fullName || '—'}
                            </p>

                            <p className="mt-2 text-gray-600">देणगी रक्कम</p>
                            <p className="font-bold text-gray-900">
                                ₹ {Number(selectedDonation.amount || 0).toLocaleString('en-IN')}
                            </p>
                        </div>

                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            देणगी रद्द करण्याचे कारण *
                        </label>

                        <textarea
                            value={cancellationReason}
                            onChange={(e) => {
                                setCancellationReason(e.target.value);
                                setCancelError('');
                            }}
                            rows={3}
                            maxLength={500}
                            placeholder="उदा. Duplicate donation entry"
                            disabled={cancelling}
                            className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 disabled:bg-gray-100"
                        />

                        <p className="mt-1 text-right text-xs text-gray-400">
                            {cancellationReason.length}/500
                        </p>

                        {cancelError && (
                            <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                {cancelError}
                            </p>
                        )}

                        <div className="mt-5 flex justify-end gap-3">

                            <button
                                type="button"
                                onClick={closeCancelModal}
                                disabled={cancelling}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                                रद्द करा
                            </button>

                            <button
                                type="button"
                                onClick={handleCancelDonation}
                                disabled={cancelling || !cancellationReason.trim()}
                                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Ban className="w-4 h-4" />
                                {cancelling ? 'प्रक्रिया सुरू आहे...' : 'देणगी रद्द करा'}
                            </button>

                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
