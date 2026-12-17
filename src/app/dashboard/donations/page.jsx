
'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import useMarathiInput from '@/en-mrHooks/useMarathiInput';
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
    CheckCircle2,
    XCircle,
    ChevronDown,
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

    // Cheque management states
    const [selectedCheque, setSelectedCheque] = useState(null);
    const [bounceReason, setBounceReason] = useState('');
    const [chequeActionLoading, setChequeActionLoading] = useState(false);
    const [chequeError, setChequeError] = useState('');
    const [openChequeMenu, setOpenChequeMenu] = useState(null);

    // Marathi typing adapters
    const setSearchForm = useCallback((updater) => {
        setSearch((prev) => updater({ search: prev }).search);
    }, []);

    const setBounceReasonForm = useCallback((updater) => {
        setBounceReason((prev) => updater({ reason: prev }).reason);
    }, []);

    const setCancellationReasonForm = useCallback((updater) => {
        setCancellationReason((prev) => updater({ reason: prev }).reason);
    }, []);

    const searchRef = useMarathiInput(setSearchForm, 'search');
    const bounceReasonRef = useMarathiInput(setBounceReasonForm, 'reason');
    const cancellationReasonRef = useMarathiInput(setCancellationReasonForm, 'reason');

    // Fetch donations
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
                throw new Error(data.message || 'देणगी इतिहास मिळवता आला नाही.');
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
            'पेमेंट स्थिती':
                d.paymentMode === 'चेक'
                    ? ({
                        Pending: 'क्लिअरन्स प्रलंबित',
                        Cleared: 'क्लिअर झाला',
                        Bounced: 'बाऊन्स झाला',
                    }[d.paymentStatus] || 'प्रलंबित')
                    : '—',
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

    // Bounce cheque modal
    const openBounceModal = (donation) => {
        setSelectedCheque(donation);
        setBounceReason('');
        setChequeError('');
    };

    const closeBounceModal = () => {
        if (chequeActionLoading) return;

        setSelectedCheque(null);
        setBounceReason('');
        setChequeError('');
    };

    // Clear cheque
    const handleClearCheque = async (donation) => {
        const confirmed = window.confirm(
            `पावती ${donation.receiptNo} चा चेक बँकेत जमा झाला आहे याची खात्री आहे का?`
        );

        if (!confirmed) return;

        try {
            setChequeActionLoading(true);
            setChequeError('');

            const response = await fetch(
                `${API_URL}/api/donations/${donation._id}/clear-cheque`,
                {
                    method: 'PATCH',
                    credentials: 'include',
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'चेक क्लिअर करता आला नाही.');
            }

            await fetchDonations();
        } catch (err) {
            setChequeError(
                err.message || 'चेक क्लिअर करताना काहीतरी चूक झाली.'
            );
        } finally {
            setChequeActionLoading(false);
        }
    };

    // Bounce cheque
    const handleBounceCheque = async () => {
        if (!selectedCheque) return;

        const reason = bounceReason.trim();

        if (!reason) {
            setChequeError('कृपया चेक बाऊन्स होण्याचे कारण लिहा.');
            return;
        }

        const confirmed = window.confirm(
            `पावती ${selectedCheque.receiptNo} चा चेक बाऊन्स झाल्याची खात्री आहे का?`
        );

        if (!confirmed) return;

        try {
            setChequeActionLoading(true);
            setChequeError('');

            const response = await fetch(
                `${API_URL}/api/donations/${selectedCheque._id}/bounce-cheque`,
                {
                    method: 'PATCH',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ reason }),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'चेक बाऊन्स म्हणून नोंदवता आला नाही.'
                );
            }

            setSelectedCheque(null);
            setBounceReason('');

            await fetchDonations();
        } catch (err) {
            setChequeError(
                err.message || 'चेक बाऊन्स करताना काहीतरी चूक झाली.'
            );
        } finally {
            setChequeActionLoading(false);
        }
    };

    // Cancellation modal
    const openCancelModal = (donation) => {
        setSelectedDonation(donation);
        setCancellationReason('');
        setCancelError('');
    };

    const closeCancelModal = () => {
        if (cancelling) return;

        setSelectedDonation(null);
        setCancellationReason('');
        setCancelError('');
    };

    // Cancel donation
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
                    body: JSON.stringify({ reason }),
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'देणगी रद्द करता आली नाही.');
            }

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

                <main className="flex-1 min-w-0 p-2 sm:p-4 md:p-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-5">

                        {/* Page heading */}
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                            देणगी इतिहास
                        </h1>

                        {/* Filters and export */}
                        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">

                            <div className="flex flex-col sm:flex-row flex-1 gap-3 min-w-0">

                                <div className="relative w-full sm:flex-1 sm:min-w-[200px] sm:max-w-md">
                                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

                                    <input
                                        ref={searchRef}
                                        type="text"
                                        placeholder="भक्ताचे नाव / पावती क्रमांक..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="w-full min-w-0 pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                                    />
                                </div>

                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="w-full sm:w-auto min-w-0 border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-orange-500"
                                />
                            </div>

                            <div className="flex w-full sm:w-auto items-center gap-2">

                                <button
                                    onClick={fetchDonations}
                                    disabled={loading}
                                    title="रिफ्रेश करा"
                                    className="flex-1 sm:flex-none inline-flex justify-center items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2.5 text-sm font-semibold text-orange-800 hover:bg-orange-100 disabled:opacity-50"
                                >
                                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                    <span className="sm:hidden">रिफ्रेश</span>
                                </button>

                                <button
                                    onClick={handleExcelExport}
                                    disabled={loading || filteredDonations.length === 0}
                                    className="flex-1 sm:flex-none inline-flex justify-center items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 sm:px-4 py-2.5 text-sm font-semibold text-green-800 hover:bg-green-100 disabled:opacity-50"
                                >
                                    <FileSpreadsheet className="w-4 h-4 shrink-0" />
                                    एक्सेल निर्यात
                                </button>
                            </div>
                        </div>

                        {/* Donation count */}
                        {!loading && !error && (
                            <div className="text-sm text-gray-600">
                                एकूण देणग्या: <strong>{filteredDonations.length}</strong>
                            </div>
                        )}

                        {/* Error message */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                                <p className="text-sm">{error}</p>

                                <button
                                    onClick={fetchDonations}
                                    className="font-semibold underline text-sm"
                                >
                                    पुन्हा प्रयत्न करा
                                </button>
                            </div>
                        )}

                        {/* Donations table */}
                        <div className="w-full overflow-x-auto border border-orange-100 rounded-xl">
                            <table className="w-full min-w-[1050px] text-left border-collapse">

                                <thead>
                                    <tr className="bg-[#FBECE0] text-gray-800 text-sm font-bold">
                                        <th className="py-3 px-4">क्र.</th>
                                        <th className="py-3 px-4">पावती क्रमांक</th>
                                        <th className="py-3 px-4">भक्ताचे नाव</th>
                                        <th className="py-3 px-4">देणगी प्रकार</th>
                                        <th className="py-3 px-4">रक्कम (₹)</th>
                                        <th className="py-3 px-4">दिनांक</th>
                                        <th className="px-4 py-3">पेमेंट स्थिती</th>
                                        <th className="py-3 px-4">स्थिती</th>
                                        <th className="py-3 px-4 text-center">कार्यवाही</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100 text-sm">

                                    {loading ? (
                                        <tr>
                                            <td colSpan="9" className="py-10 text-center text-gray-500">
                                                देणगी इतिहास लोड होत आहे...
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan="9" className="py-10 text-center text-gray-500">
                                                माहिती उपलब्ध नाही.
                                            </td>
                                        </tr>
                                    ) : filteredDonations.length === 0 ? (
                                        <tr>
                                            <td colSpan="9" className="py-10 text-center text-gray-500">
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

                                                    <td className="px-4 py-3">
                                                        {item.paymentMode === 'चेक' ? (
                                                            <span
                                                                className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                                                                    item.paymentStatus === 'Cleared'
                                                                        ? 'bg-green-100 text-green-700'
                                                                        : item.paymentStatus === 'Bounced'
                                                                            ? 'bg-red-100 text-red-700'
                                                                            : 'bg-orange-100 text-orange-700'
                                                                }`}
                                                            >
                                                                {{
                                                                    Pending: 'क्लिअरन्स प्रलंबित',
                                                                    Cleared: 'क्लिअर झाला',
                                                                    Bounced: 'बाऊन्स झाला',
                                                                }[item.paymentStatus] || 'प्रलंबित'}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400">—</span>
                                                        )}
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
                                                        <div className="flex justify-center items-center gap-2">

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

                                                            {item.paymentMode === 'चेक' &&
                                                                item.paymentStatus === 'Pending' &&
                                                                !isCancelled && (
                                                                    <div className="relative">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setOpenChequeMenu(
                                                                                    openChequeMenu === item._id ? null : item._id
                                                                                )
                                                                            }
                                                                            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-orange-100 px-3 py-2 text-sm font-medium text-orange-700 hover:bg-orange-200"
                                                                        >
                                                                            चेक व्यवस्थापन
                                                                            <ChevronDown size={16} />
                                                                        </button>

                                                                        {openChequeMenu === item._id && (
                                                                            <div className="absolute right-0 z-30 mt-2 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        setOpenChequeMenu(null);
                                                                                        handleClearCheque(item);
                                                                                    }}
                                                                                    disabled={chequeActionLoading}
                                                                                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-green-700 hover:bg-green-50 disabled:opacity-50"
                                                                                >
                                                                                    <CheckCircle2 size={16} />
                                                                                    चेक क्लिअर करा
                                                                                </button>

                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        setOpenChequeMenu(null);
                                                                                        openBounceModal(item);
                                                                                    }}
                                                                                    disabled={chequeActionLoading}
                                                                                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
                                                                                >
                                                                                    <XCircle size={16} />
                                                                                    चेक बाऊन्स करा
                                                                                </button>
                                                                            </div>
                                                                        )}
                                                                    </div>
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

            {/* Bounce cheque modal */}
            {selectedCheque && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4">
                    <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-xl bg-white p-4 sm:p-6 shadow-xl">

                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h2 className="text-lg font-bold text-gray-800">
                                चेक बाऊन्स नोंदवा
                            </h2>

                            <button
                                type="button"
                                onClick={closeBounceModal}
                                disabled={chequeActionLoading}
                                className="shrink-0 rounded-lg p-1 text-gray-500 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="mb-4 rounded-lg bg-orange-50 p-3 text-sm text-orange-800">
                            <p>
                                <strong>पावती क्रमांक:</strong> {selectedCheque.receiptNo}
                            </p>
                            <p>
                                <strong>देणगी रक्कम:</strong> ₹
                                {Number(selectedCheque.amount).toLocaleString('en-IN')}
                            </p>
                        </div>

                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            चेक बाऊन्स होण्याचे कारण *
                        </label>

                        <textarea
                            ref={bounceReasonRef}
                            value={bounceReason}
                            onChange={(e) => setBounceReason(e.target.value)}
                            placeholder="उदा. खात्यात पुरेशी रक्कम उपलब्ध नाही."
                            rows={3}
                            disabled={chequeActionLoading}
                            className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />

                        {chequeError && (
                            <p className="mt-2 text-sm text-red-600">
                                {chequeError}
                            </p>
                        )}

                        <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3">
                            <button
                                type="button"
                                onClick={closeBounceModal}
                                disabled={chequeActionLoading}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                                रद्द करा
                            </button>

                            <button
                                type="button"
                                onClick={handleBounceCheque}
                                disabled={chequeActionLoading || !bounceReason.trim()}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {chequeActionLoading ? 'प्रक्रिया सुरू आहे...' : 'चेक बाऊन्स करा'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Cancellation modal */}
            {selectedDonation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4">

                    <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-4 sm:p-6 shadow-xl">

                        <div className="flex items-center justify-between gap-3 mb-4">
                            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                                देणगी रद्द करा
                            </h2>

                            <button
                                type="button"
                                onClick={closeCancelModal}
                                disabled={cancelling}
                                className="shrink-0 rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="mb-4 rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm">
                            <p className="text-gray-600">पावती क्रमांक</p>
                            <p className="font-bold text-gray-900 break-words">
                                {selectedDonation.receiptNo}
                            </p>

                            <p className="mt-2 text-gray-600">भक्ताचे नाव</p>
                            <p className="font-semibold text-gray-900 break-words">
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
                            ref={cancellationReasonRef}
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

                        <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3">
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
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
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
