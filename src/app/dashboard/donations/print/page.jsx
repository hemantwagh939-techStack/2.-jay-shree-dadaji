
'use client';

import { useEffect, useState } from 'react';
import { Printer, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ReceiptTemplate from '@/components/ReceiptTemplate.jsx';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const formatDate = (date) => {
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

export default function PrintReceiptPage() {
    const router = useRouter();

    const [receipt, setReceipt] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let isMounted = true;

        const fetchReceipt = async () => {
            try {
                setLoading(true);
                setError('');

                const params = new URLSearchParams(window.location.search);
                const donationId = params.get('id');

                if (!donationId) {
                    throw new Error('पावती क्रमांक उपलब्ध नाही.');
                }

                const response = await fetch(
                    `${API_URL}/api/donations/${encodeURIComponent(donationId)}`,
                    {
                        method: 'GET',
                        credentials: 'include',
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || 'पावतीची माहिती मिळवता आली नाही.'
                    );
                }

                const donation = data.donation;

                if (!donation) {
                    throw new Error('देणगीची माहिती उपलब्ध नाही.');
                }

                if (isMounted) {
                    setReceipt({
                        receiptNo: donation.receiptNo || '',
                        date: formatDate(donation.donationDate),
                        devoteeName: donation.devotee?.fullName || '',
                        mobile: donation.devotee?.mobile || '',
                        donationType: donation.donationType?.name || '',
                        paymentMode: donation.paymentMode || '',
                        transactionId: donation.transactionId || '',
                        amount: Number(donation.amount || 0).toLocaleString('en-IN'),
                        amountInWords: '',
                        // Payment information
                        paymentStatus: donation.paymentStatus || 'Received',

                        // Cancellation information
                        status: donation.status || 'Active',
                        cancellationReason: donation.cancellationReason || '',
                        cancelledAt: formatDate(donation.cancelledAt),
                    });
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.message || 'काहीतरी चूक झाली.');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchReceipt();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <div className="space-y-6 py-6">

            <div className="flex items-center justify-between max-w-3xl mx-auto px-4 no-print">

                <button
                    onClick={() => router.back()}
                    className="inline-flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium"
                >
                    <ArrowLeft className="w-4 h-4" />
                    मागे जा
                </button>

                <button
                    onClick={() => window.print()}
                    disabled={!receipt || loading}
                    className="inline-flex items-center gap-2 bg-[#E65C19] hover:bg-[#cc4e12] text-white px-5 py-2.5 rounded-lg font-semibold shadow disabled:opacity-50"
                >
                    <Printer className="w-4 h-4" />
                    पावती प्रिंट करा
                </button>

            </div>

            {loading && (
                <div className="max-w-3xl mx-auto bg-white rounded-xl p-10 text-center shadow-sm">
                    <p className="text-gray-600">
                        पावतीची माहिती लोड होत आहे...
                    </p>
                </div>
            )}

            {error && (
                <div className="max-w-3xl mx-auto bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                    <p className="text-red-700 font-medium">
                        {error}
                    </p>

                    <button
                        onClick={() => router.back()}
                        className="mt-4 bg-[#E65C19] text-white px-5 py-2 rounded-lg"
                    >
                        मागे जा
                    </button>
                </div>
            )}

            {!loading && receipt && (
                <ReceiptTemplate receipt={receipt} />
            )}

        </div>
    );
}
