'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Upload } from 'lucide-react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';


export default function AddDevoteePage() {
    const fieldClass =
        'w-full border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500';

    const devoteeTypes = [
        'नियमित भक्त',
        'आजीवन भक्त',
        'सेवक भक्त',
        'देणगीदार',
        'विशेष भक्त',
    ];

    const membershipTypes = [
        'मासिक',
        'त्रैमासिक',
        'वार्षिक',
        'आजीवन',
        'विशेष',
    ];

    const states = [
        'महाराष्ट्र',
        'गुजरात',
        'मध्य प्रदेश',
        'कर्नाटक',
        'गोवा',
        'राजस्थान',
        'तेलंगणा',
        'इतर',
    ];
    const router = useRouter();
    const [formData, setFormData] = useState({
        fullName: '',
        mobile: '',
        email: '',
        address: '',
        photo: null,
        gender: '',
        city: '',
        taluka: '',
        district: '',
        state: 'महाराष्ट्र',
        type: '',
        membership: '',
    });
    const [photoPreview, setPhotoPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setFormData((prev) => ({ ...prev, photo: file }));
        const previewUrl = URL.createObjectURL(file);
        setPhotoPreview(previewUrl);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!/^[0-9]{10}$/.test(formData.mobile)) {
            setError('कृपया योग्य 10 अंकी मोबाईल नंबर टाका.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/devotees`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                    body: JSON.stringify({
                        fullName: formData.fullName.trim(),
                        mobile: formData.mobile.trim(),
                        email: formData.email.trim(),
                        address: formData.address.trim(),
                        photo: '',
                        gender: formData.gender,
                        city: formData.city.trim(),
                        taluka: formData.taluka.trim(),
                        district: formData.district.trim(),
                        state: formData.state,
                        type: formData.type,
                        membership: formData.membership,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'भक्ताची माहिती जतन करता आली नाही.');
            }

            alert('भक्ताची माहिती यशस्वीरित्या जतन झाली!');
            // Clear all form fields
            setFormData({
                fullName: '',
                mobile: '',
                email: '',
                address: '',
                photo: null,
                gender: '',
                city: '',
                taluka: '',
                district: '',
                state: 'महाराष्ट्र',
                type: '',
                membership: '',
            });

            // Clear photo preview
            setPhotoPreview(null);

            router.push('/dashboard/devotees');
            router.refresh();

        } catch (error) {
            console.error('Add devotee error:', error);
            setError(error.message || 'काहीतरी चूक झाली.');
        } finally {
            setLoading(false);
        }
    };


    return (
        <>
            <Header />
            <div className="flex min-h-screen bg-orange-50/30">
                <Sidebar />
                <main className="flex-1 min-w-0 p-4 md:p-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 min-w-4xl">
                        <h1 className="text-2xl font-bold text-gray-900 mb-6">नवीन भक्त जोडा</h1>


                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                                {/* Left Form Fields */}
                                <div className="lg:col-span-2 space-y-5">
                                    {/* Full Name */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">
                                            भक्ताचे पूर्ण नाव <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="राजेश पाटील"
                                            value={formData.fullName}
                                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                            className="sm:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    {/* Mobile Number */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">
                                            मोबाईल नंबर <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="tel"
                                            name="mobile"
                                            value={formData.mobile}
                                            maxLength={10}
                                            inputMode="numeric"
                                            placeholder="10 अंकी मोबाईल नंबर टाका"
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, '').slice(0, 10);

                                                setFormData((prev) => ({
                                                    ...prev,
                                                    mobile: value,
                                                }));
                                            }}
                                            className="sm:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    {/* Email */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">ईमेल</label>
                                        <input
                                            type="email"
                                            placeholder="rajesh@gmail.com"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="sm:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    {/* Address */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                                        <label className="font-semibold text-gray-700 pt-2">पत्ता</label>
                                        <textarea
                                            rows={3}
                                            placeholder="सांगवी, ता. नाशिक"
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            className="sm:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    {/* Gender */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">लिंग</label>
                                        <select
                                            value={formData.gender}
                                            onChange={(e) =>
                                                setFormData({ ...formData, gender: e.target.value })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        >
                                            <option value="">लिंग निवडा</option>
                                            <option value="पुरुष">पुरुष</option>
                                            <option value="स्त्री">स्त्री</option>
                                            <option value="इतर">इतर</option>
                                        </select>
                                    </div>

                                    {/* City */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">शहर / गाव</label>
                                        <input
                                            type="text"
                                            placeholder="सांगवी"
                                            value={formData.city}
                                            onChange={(e) =>
                                                setFormData({ ...formData, city: e.target.value })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        />
                                    </div>

                                    {/* Taluka */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">तालुका</label>
                                        <input
                                            type="text"
                                            placeholder="नाशिक"
                                            value={formData.taluka}
                                            onChange={(e) =>
                                                setFormData({ ...formData, taluka: e.target.value })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        />
                                    </div>

                                    {/* District */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">जिल्हा</label>
                                        <input
                                            type="text"
                                            placeholder="नाशिक"
                                            value={formData.district}
                                            onChange={(e) =>
                                                setFormData({ ...formData, district: e.target.value })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        />
                                    </div>

                                    {/* State */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">राज्य</label>
                                        <select
                                            value={formData.state}
                                            onChange={(e) =>
                                                setFormData({ ...formData, state: e.target.value })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        >
                                            {states.map((state) => (
                                                <option key={state} value={state}>{state}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Devotee Type */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">भक्त प्रकार</label>
                                        <select
                                            value={formData.type}
                                            onChange={(e) =>
                                                setFormData({ ...formData, type: e.target.value })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        >
                                            <option value="">भक्त प्रकार निवडा</option>
                                            {devoteeTypes.map((type) => (
                                                <option key={type} value={type}>{type}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Membership */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">सदस्यत्व प्रकार</label>
                                        <select
                                            value={formData.membership}
                                            onChange={(e) =>
                                                setFormData({ ...formData, membership: e.target.value })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        >
                                            <option value="">सदस्यत्व प्रकार निवडा</option>
                                            {membershipTypes.map((membership) => (
                                                <option key={membership} value={membership}>
                                                    {membership}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                </div>

                                {/* Right Photo Upload Box */}
                                <div className="flex flex-col items-center justify-center">
                                    <label className="w-40 h-44 border border-gray-300 rounded-xl bg-gray-50/70 hover:bg-orange-50/40 transition flex flex-col items-center justify-center p-3 cursor-pointer text-center">
                                        {photoPreview ? (
                                            <img
                                                src={photoPreview}
                                                alt="भक्त फोटो"
                                                className="w-full h-full object-cover rounded-lg"
                                            />
                                        ) : (
                                            <>
                                                <div className="w-16 h-16 rounded-full bg-gray-300 text-white flex items-center justify-center mb-2">
                                                    <User className="w-10 h-10" />
                                                </div>
                                                <span className="text-xs font-semibold text-gray-700 leading-snug">
                                                    फोटो अपलोड करा
                                                    <br />
                                                    (JPG/PNG)
                                                </span>
                                            </>
                                        )}
                                        <input
                                            type="file"
                                            accept="image/png,image/jpeg"
                                            onChange={handlePhotoChange}
                                            className="hidden"
                                        />
                                    </label>

                                    {photoPreview && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPhotoPreview(null);
                                                setFormData((prev) => ({ ...prev, photo: null }));
                                            }}
                                            className="mt-2 text-xs text-red-600 hover:underline cursor-pointer"
                                        >
                                            फोटो हटवा
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Footer Action Buttons */}
                            <div className="flex justify-end gap-3 pt-5 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => router.push('/dashboard/devotees')}
                                    className="px-7 py-2.5 rounded-lg bg-[#E5E7EB] hover:bg-gray-300 text-gray-800 font-bold text-sm cursor-pointer"
                                >
                                    रद्द करा
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="px-7 py-2.5 rounded-lg bg-[#E65C19] hover:bg-[#cc4e12] text-white font-bold text-sm shadow cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'जतन होत आहे...' : 'जतन करा'}
                                </button>
                            </div>
                        </form>
                    </div>
                </main>
            </div>
        </>
    );
}