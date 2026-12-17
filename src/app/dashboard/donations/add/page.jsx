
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

const getInitialForm = () => ({
    devoteeId: '',
    donationType: '',
    amount: '',
    paymentMode: 'रोख',
    transactionId: '',
    date: getTodayDate(),
    chequeNumber: '',
    bankName: '',
    branchName: '',
    chequeDate: getTodayDate(),
    accountHolderName: ''
});

const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';

        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
};

export default function AddDonationPage() {
    const router = useRouter();

    const [devotees, setDevotees] = useState([]);
    const [donationTypes, setDonationTypes] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState(getInitialForm);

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

    const handleOnlinePayment = async () => {
        const scriptLoaded = await loadRazorpayScript();

        if (!scriptLoaded) {
            throw new Error('Razorpay Checkout लोड करता आले नाही.');
        }

        const orderResponse = await fetch(
            `${API_URL}/api/payments/create-order`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    devotee: form.devoteeId,
                    donationType: form.donationType,
                    amount: Number(form.amount),
                    donationDate: form.date
                })
            }
        );

        const orderData = await orderResponse.json();

        if (!orderResponse.ok || !orderData.success) {
            throw new Error(
                orderData.message || 'पेमेंट ऑर्डर तयार करता आला नाही.'
            );
        }

        const selectedDevotee = devotees.find(
            (item) => item._id === form.devoteeId
        );

        return new Promise((resolve, reject) => {
            const options = {
                key: orderData.key,
                amount: orderData.order.amount,
                currency: orderData.order.currency,
                name: 'जय श्री दादाजी, सांगवी',
                description: 'मंदिर देणगी',
                order_id: orderData.order.id,

                prefill: {
                    name: selectedDevotee?.fullName || '',
                    contact: selectedDevotee?.mobile || '',
                    email: selectedDevotee?.email || ''
                },

                theme: {
                    color: '#E65C19'
                },

                handler: async function (paymentResponse) {
                    try {
                        const verifyResponse = await fetch(
                            `${API_URL}/api/payments/verify`,
                            {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json'
                                },
                                credentials: 'include',
                                body: JSON.stringify({
                                    razorpay_order_id:
                                        paymentResponse.razorpay_order_id,
                                    razorpay_payment_id:
                                        paymentResponse.razorpay_payment_id,
                                    razorpay_signature:
                                        paymentResponse.razorpay_signature
                                })
                            }
                        );

                        const verifyData = await verifyResponse.json();

                        if (!verifyResponse.ok || !verifyData.success) {
                            throw new Error(
                                verifyData.message ||
                                'पेमेंट पडताळणी अयशस्वी झाली.'
                            );
                        }

                        if (!verifyData.donation?._id) {
                            throw new Error(
                                'पेमेंट यशस्वी झाले, परंतु पावतीची माहिती मिळाली नाही.'
                            );
                        }

                        router.push(
                            `/dashboard/donations/print?id=${encodeURIComponent(
                                verifyData.donation._id
                            )}`
                        );

                        resolve();

                    } catch (error) {
                        reject(error);
                    }
                },

                modal: {
                    ondismiss: function () {
                        resolve();
                    }
                }
            };

            const razorpayCheckout = new window.Razorpay(options);
            razorpayCheckout.open();
        });
    };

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

            if (form.paymentMode === 'चेक') {
                if (
                    !form.chequeNumber.trim() ||
                    !form.bankName.trim() ||
                    !form.branchName.trim() ||
                    !form.chequeDate ||
                    !form.accountHolderName.trim()
                ) {
                    throw new Error('कृपया चेकची सर्व आवश्यक माहिती भरा.');
                }
            }

            if (
                form.paymentMode === 'ऑनलाइन' &&
                !Number.isSafeInteger(Number(form.amount))
            ) {
                throw new Error(
                    'ऑनलाइन देणगीसाठी कृपया पूर्ण रुपयांमध्ये रक्कम भरा.'
                );
            }

            if (form.paymentMode === 'ऑनलाइन') {
                await handleOnlinePayment();
                return;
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
                    donationDate: form.date,

                    ...(form.paymentMode === 'चेक' && {
                        chequeDetails: {
                            chequeNumber: form.chequeNumber.trim(),
                            bankName: form.bankName.trim(),
                            branchName: form.branchName.trim(),
                            chequeDate: form.chequeDate,
                            accountHolderName: form.accountHolderName.trim()
                        }
                    })
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'देणगी नोंदवता आली नाही.'
                );
            }

            if (!data.donation?._id) {
                throw new Error(
                    'देणगी जतन झाली, परंतु पावतीची माहिती मिळाली नाही.'
                );
            }

            setForm({
                ...getInitialForm(),
                devoteeId: devotees[0]?._id || '',
                donationType: donationTypes[0]?._id || ''
            });

            router.push(
                `/dashboard/donations/print?id=${encodeURIComponent(
                    data.donation._id
                )}`
            );

        } catch (err) {
            setError(err.message || 'काहीतरी चूक झाली.');
        } finally {
            setSaving(false);
        }
    };

    const inputClass =
        'w-full min-w-0 border border-gray-300 rounded-lg px-3 py-2.5 bg-white focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-200';

    const labelClass = 'block font-medium text-gray-700 mb-1';

    return (
        <>
            <Header />

            <div className="flex min-h-screen bg-orange-50/30">
                <Sidebar />

                <main className="flex-1 min-w-0 p-2 sm:p-4 md:p-6">
                    <div className="w-full max-w-4xl bg-white rounded-2xl shadow-sm border border-orange-100 p-4 sm:p-6">

                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5 sm:mb-6">
                            नवीन देणगी नोंदणी
                        </h1>

                        {error && (
                            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-3 rounded-lg text-sm break-words">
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
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-4 md:items-center">
                                    <label className="font-semibold text-gray-700">
                                        भक्ताचे नाव <span className="text-red-600">*</span>
                                    </label>

                                    <div className="md:col-span-2 flex flex-col sm:flex-row gap-2 sm:gap-3 min-w-0">
                                        <select
                                            required
                                            value={form.devoteeId}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    devoteeId: e.target.value
                                                })
                                            }
                                            className={`${inputClass} flex-1`}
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
                                            className="inline-flex justify-center items-center gap-1.5 bg-[#E65C19] hover:bg-[#cc4e12] text-white px-4 py-2.5 rounded-lg font-semibold text-sm shrink-0"
                                        >
                                            <UserPlus className="w-4 h-4" />
                                            + नवीन भक्त
                                        </Link>
                                    </div>
                                </div>

                                {/* Donation Type */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-4 md:items-center">
                                    <label className="font-semibold text-gray-700">
                                        देणगी प्रकार <span className="text-red-600">*</span>
                                    </label>

                                    <select
                                        required
                                        value={form.donationType}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                donationType: e.target.value
                                            })
                                        }
                                        className={`${inputClass} md:col-span-2`}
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
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-4 md:items-center">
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
                                            setForm({
                                                ...form,
                                                amount: e.target.value
                                            })
                                        }
                                        className={`${inputClass} md:col-span-2`}
                                        placeholder="देणगी रक्कम भरा"
                                    />
                                </div>

                                {/* Payment Mode */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-4 md:items-center">
                                    <label className="font-semibold text-gray-700">
                                        पेमेंट पद्धत <span className="text-red-600">*</span>
                                    </label>

                                    <div className="md:col-span-2 flex flex-wrap gap-x-5 gap-y-3">
                                        {['रोख', 'चेक', 'ऑनलाइन'].map((mode) => (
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

                                {/* Cheque Details */}
                                {form.paymentMode === 'चेक' && (
                                    <div className="border border-orange-200 bg-orange-50/50 rounded-xl p-3 sm:p-5 space-y-4">
                                        <h3 className="font-bold text-gray-800">
                                            चेकची माहिती
                                        </h3>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                            <div className="min-w-0">
                                                <label className={labelClass}>
                                                    चेक क्रमांक *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.chequeNumber}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            chequeNumber: e.target.value
                                                        })
                                                    }
                                                    className={inputClass}
                                                    placeholder="चेक क्रमांक भरा"
                                                />
                                            </div>

                                            <div className="min-w-0">
                                                <label className={labelClass}>
                                                    बँकेचे नाव *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.bankName}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            bankName: e.target.value
                                                        })
                                                    }
                                                    className={inputClass}
                                                    placeholder="बँकेचे नाव भरा"
                                                />
                                            </div>

                                            <div className="min-w-0">
                                                <label className={labelClass}>
                                                    शाखेचे नाव *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.branchName}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            branchName: e.target.value
                                                        })
                                                    }
                                                    className={inputClass}
                                                    placeholder="शाखेचे नाव भरा"
                                                />
                                            </div>

                                            <div className="min-w-0">
                                                <label className={labelClass}>
                                                    चेक दिनांक *
                                                </label>
                                                <input
                                                    type="date"
                                                    required
                                                    value={form.chequeDate}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            chequeDate: e.target.value
                                                        })
                                                    }
                                                    className={inputClass}
                                                />
                                            </div>

                                            <div className="md:col-span-2 min-w-0">
                                                <label className={labelClass}>
                                                    खातेधारकाचे नाव *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.accountHolderName}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            accountHolderName: e.target.value
                                                        })
                                                    }
                                                    className={inputClass}
                                                    placeholder="खातेधारकाचे नाव भरा"
                                                />
                                            </div>
                                        </div>

                                        <p className="text-sm text-orange-800 leading-relaxed">
                                            सूचना: चेकची रक्कम बँकेत जमा होऊन क्लिअर झाल्यानंतरच
                                            देणगीची रक्कम निश्चित उत्पन्नामध्ये समाविष्ट केली जाईल.
                                        </p>
                                    </div>
                                )}

                                {/* Donation Date */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-4 md:items-center">
                                    <label className="font-semibold text-gray-700">
                                        देणगी दिनांक <span className="text-red-600">*</span>
                                    </label>

                                    <input
                                        type="date"
                                        required
                                        value={form.date}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                date: e.target.value
                                            })
                                        }
                                        className={`${inputClass} md:col-span-2`}
                                    />
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3 pt-4 border-t border-gray-100">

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
                                        disabled={
                                            saving ||
                                            devotees.length === 0 ||
                                            donationTypes.length === 0
                                        }
                                        className="w-full sm:w-auto inline-flex justify-center items-center gap-2 px-5 sm:px-6 py-2.5 rounded-lg bg-[#E65C19] hover:bg-[#cc4e12] text-white font-semibold shadow cursor-pointer disabled:opacity-50"
                                    >
                                        <Receipt className="w-4 h-4 shrink-0" />
                                        {saving
                                            ? 'नोंदणी होत आहे...'
                                            : form.paymentMode === 'ऑनलाइन'
                                                ? 'ऑनलाइन पेमेंट करा'
                                                : 'देणगी नोंदवा आणि पावती तयार करा'}
                                    </button>

                                </div>

                                {devotees.length === 0 && (
                                    <p className="text-red-600 text-sm text-left sm:text-right">
                                        प्रथम भक्ताची नोंदणी करा.
                                    </p>
                                )}

                                {donationTypes.length === 0 && (
                                    <p className="text-red-600 text-sm text-left sm:text-right">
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
