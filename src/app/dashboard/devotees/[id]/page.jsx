
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { User } from 'lucide-react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

export default function EditDevoteePage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id;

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

    const [formData, setFormData] = useState({
        fullName: '',
        mobile: '',
        email: '',
        address: '',
        photo: '',
        gender: '',
        city: '',
        taluka: '',
        district: '',
        state: 'महाराष्ट्र',
        type: '',
        membership: '',
    });

    const [photoPreview, setPhotoPreview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Fetch existing devotee
    useEffect(() => {
        if (!id) return;

        const fetchDevotee = async () => {
            try {
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/devotees/${id}`,
                    { credentials: 'include' }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || 'भक्ताची माहिती मिळाली नाही.'
                    );
                }

                const devotee = data.devotee;

                setFormData({
                    fullName: devotee.fullName || '',
                    mobile: devotee.mobile || '',
                    email: devotee.email || '',
                    address: devotee.address || '',
                    photo: devotee.photo || '',
                    gender: devotee.gender || '',
                    city: devotee.city || '',
                    taluka: devotee.taluka || '',
                    district: devotee.district || '',
                    state: devotee.state || 'महाराष्ट्र',
                    type: devotee.type || '',
                    membership: devotee.membership || '',
                });

                setPhotoPreview(devotee.photo || null);

            } catch (error) {
                console.error('Fetch devotee error:', error);
                setError(error.message || 'माहिती मिळवताना त्रुटी आली.');
            } finally {
                setLoading(false);
            }
        };

        fetchDevotee();
    }, [id]);

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setFormData((prev) => ({ ...prev, photo: file }));

        const previewUrl = URL.createObjectURL(file);
        setPhotoPreview(previewUrl);
    };

    // Update devotee
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!/^[0-9]{10}$/.test(formData.mobile)) {
            setError('कृपया योग्य 10 अंकी मोबाईल नंबर टाका.');
            return;
        }

        setSaving(true);
        setError('');

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/devotees/${id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                    body: JSON.stringify({
                        fullName: formData.fullName.trim(),
                        mobile: formData.mobile.trim(),
                        email: formData.email.trim(),
                        address: formData.address.trim(),
                        photo:
                            typeof formData.photo === 'string'
                                ? formData.photo
                                : '',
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

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'भक्ताची माहिती अपडेट करता आली नाही.'
                );
            }

            alert('भक्ताची माहिती यशस्वीरित्या अपडेट झाली!');

            router.push('/dashboard/devotees');
            router.refresh();

        } catch (error) {
            console.error('Update devotee error:', error);
            setError(error.message || 'काहीतरी चूक झाली.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <>
                <Header />
                <div className="flex min-h-screen bg-orange-50/30">
                    <Sidebar />
                    <main className="flex-1 p-6">
                        भक्ताची माहिती लोड होत आहे...
                    </main>
                </div>
            </>
        );
    }

    return (
        <>
            <Header />

            <div className="flex min-h-screen bg-orange-50/30">
                <Sidebar />

                <main className="flex-1 min-w-0 p-4 md:p-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 min-w-0">

                        <h1 className="text-2xl font-bold text-gray-900 mb-6">
                            भक्ताची माहिती संपादित करा
                        </h1>

                        {error && (
                            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                                <div className="lg:col-span-2 space-y-5">

                                    {/* Full Name */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">
                                            भक्ताचे पूर्ण नाव *
                                        </label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.fullName}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    fullName: e.target.value,
                                                })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        />
                                    </div>

                                    {/* Mobile */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">
                                            मोबाईल नंबर *
                                        </label>
                                        <input
                                            required
                                            type="tel"
                                            maxLength={10}
                                            inputMode="numeric"
                                            value={formData.mobile}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    mobile: e.target.value
                                                        .replace(/\D/g, '')
                                                        .slice(0, 10),
                                                })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        />
                                    </div>

                                    {/* Email */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">
                                            ईमेल
                                        </label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    email: e.target.value,
                                                })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        />
                                    </div>

                                    {/* Address */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                                        <label className="font-semibold text-gray-700 pt-2">
                                            पत्ता
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={formData.address}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    address: e.target.value,
                                                })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        />
                                    </div>

                                    {/* Gender */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">
                                            लिंग
                                        </label>
                                        <select
                                            value={formData.gender}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    gender: e.target.value,
                                                })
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
                                    {[
                                        ['city', 'शहर / गाव', 'सांगवी'],
                                        ['taluka', 'तालुका', 'नाशिक'],
                                        ['district', 'जिल्हा', 'नाशिक'],
                                    ].map(([field, label, placeholder]) => (
                                        <div
                                            key={field}
                                            className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center"
                                        >
                                            <label className="font-semibold text-gray-700">
                                                {label}
                                            </label>
                                            <input
                                                type="text"
                                                placeholder={placeholder}
                                                value={formData[field]}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        [field]: e.target.value,
                                                    })
                                                }
                                                className={`sm:col-span-2 ${fieldClass}`}
                                            />
                                        </div>
                                    ))}

                                    {/* State */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">
                                            राज्य
                                        </label>
                                        <select
                                            value={formData.state}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    state: e.target.value,
                                                })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        >
                                            {states.map((state) => (
                                                <option key={state} value={state}>
                                                    {state}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Devotee Type */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">
                                            भक्त प्रकार
                                        </label>
                                        <select
                                            value={formData.type}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    type: e.target.value,
                                                })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        >
                                            <option value="">भक्त प्रकार निवडा</option>
                                            {devoteeTypes.map((type) => (
                                                <option key={type} value={type}>
                                                    {type}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Membership */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">
                                            सदस्यत्व प्रकार
                                        </label>
                                        <select
                                            value={formData.membership}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    membership: e.target.value,
                                                })
                                            }
                                            className={`sm:col-span-2 ${fieldClass}`}
                                        >
                                            <option value="">सदस्यत्व प्रकार निवडा</option>
                                            {membershipTypes.map((membership) => (
                                                <option
                                                    key={membership}
                                                    value={membership}
                                                >
                                                    {membership}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                </div>

                                {/* Photo Preview */}
                                <div className="flex flex-col items-center justify-center">
                                    <label className="w-40 h-44 border border-gray-300 rounded-xl bg-gray-50/70 hover:bg-orange-50/40 transition flex flex-col items-center justify-center p-3 cursor-pointer text-center">

                                        {photoPreview ? (
                                            <img
                                                src={
                                                    typeof photoPreview === 'string'
                                                        ? photoPreview
                                                        : URL.createObjectURL(photoPreview)
                                                }
                                                alt="भक्त फोटो"
                                                className="w-full h-full object-cover rounded-lg"
                                            />
                                        ) : (
                                            <>
                                                <div className="w-16 h-16 rounded-full bg-gray-300 text-white flex items-center justify-center mb-2">
                                                    <User className="w-10 h-10" />
                                                </div>
                                                <span className="text-xs font-semibold text-gray-700">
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
                                </div>

                            </div>

                            {/* Buttons */}
                            <div className="flex justify-end gap-3 pt-5 border-t border-gray-100">

                                <button
                                    type="button"
                                    onClick={() =>
                                        router.push('/dashboard/devotees')
                                    }
                                    className="px-7 py-2.5 rounded-lg bg-[#E5E7EB] hover:bg-gray-300 text-gray-800 font-bold text-sm cursor-pointer"
                                >
                                    रद्द करा
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-7 py-2.5 rounded-lg bg-[#E65C19] hover:bg-[#cc4e12] text-white font-bold text-sm shadow cursor-pointer disabled:opacity-60"
                                >
                                    {saving ? 'अपडेट होत आहे...' : 'बदल जतन करा'}
                                </button>

                            </div>
                        </form>
                    </div>
                </main>
            </div>
        </>
    );
}
