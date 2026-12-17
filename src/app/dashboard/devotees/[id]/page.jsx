
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { User } from 'lucide-react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';
import useMarathiInput from '@/en-mrHooks/useMarathiInput';

export default function EditDevoteePage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id;

    const fieldClass =
        'w-full min-w-0 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500';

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

    const fullNameRef = useMarathiInput(setFormData, 'fullName');
    const addressRef = useMarathiInput(setFormData, 'address');
    const cityRef = useMarathiInput(setFormData, 'city');
    const talukaRef = useMarathiInput(setFormData, 'taluka');
    const districtRef = useMarathiInput(setFormData, 'district');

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

    // Photo selection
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

    // Loading state
    if (loading) {
        return (
            <>
                <Header />

                <div className="flex min-h-screen min-w-0 bg-orange-50/30">
                    <Sidebar />

                    <main className="min-w-0 flex-1 p-3 sm:p-4 md:p-6">
                        भक्ताची माहिती लोड होत आहे...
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

                <main className="min-w-0 flex-1 p-2 sm:p-4 md:p-6">

                    <div className="min-w-0 rounded-2xl border border-orange-100 bg-white p-3 shadow-sm sm:p-4 md:p-6">

                        <h1 className="mb-5 text-xl font-bold text-gray-900 sm:mb-6 sm:text-2xl">
                            भक्ताची माहिती संपादित करा
                        </h1>

                        {error && (
                            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700 sm:px-4">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="min-w-0 space-y-5 sm:space-y-6">

                            <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-3">

                                {/* Left Form Fields */}
                                <div className="min-w-0 space-y-5 lg:col-span-2">

                                    {/* Full Name */}
                                    <div className="grid min-w-0 grid-cols-1 items-center gap-2 sm:grid-cols-3 sm:gap-3">
                                        <label className="font-semibold text-gray-700">
                                            भक्ताचे पूर्ण नाव *
                                        </label>

                                        <input
                                            ref={fullNameRef}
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
                                    <div className="grid min-w-0 grid-cols-1 items-center gap-2 sm:grid-cols-3 sm:gap-3">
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
                                    <div className="grid min-w-0 grid-cols-1 items-center gap-2 sm:grid-cols-3 sm:gap-3">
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
                                    <div className="grid min-w-0 grid-cols-1 items-start gap-2 sm:grid-cols-3 sm:gap-3">
                                        <label className="font-semibold text-gray-700 sm:pt-2">
                                            पत्ता
                                        </label>

                                        <textarea
                                            ref={addressRef}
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
                                    <div className="grid min-w-0 grid-cols-1 items-center gap-2 sm:grid-cols-3 sm:gap-3">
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

                                    {/* City, Taluka, District */}
                                    {[
                                        ['city', 'शहर / गाव', 'सांगवी'],
                                        ['taluka', 'तालुका', 'नाशिक'],
                                        ['district', 'जिल्हा', 'नाशिक'],
                                    ].map(([field, label, placeholder]) => (
                                        <div
                                            key={field}
                                            className="grid min-w-0 grid-cols-1 items-center gap-2 sm:grid-cols-3 sm:gap-3"
                                        >
                                            <label className="font-semibold text-gray-700">
                                                {label}
                                            </label>

                                            <input
                                                ref={
                                                    field === 'city'
                                                        ? cityRef
                                                        : field === 'taluka'
                                                            ? talukaRef
                                                            : districtRef
                                                }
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
                                    <div className="grid min-w-0 grid-cols-1 items-center gap-2 sm:grid-cols-3 sm:gap-3">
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
                                    <div className="grid min-w-0 grid-cols-1 items-center gap-2 sm:grid-cols-3 sm:gap-3">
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
                                    <div className="grid min-w-0 grid-cols-1 items-center gap-2 sm:grid-cols-3 sm:gap-3">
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
                                <div className="flex min-w-0 flex-col items-center justify-center lg:pt-2">

                                    <label className="flex h-44 w-40 max-w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-gray-300 bg-gray-50/70 p-3 text-center transition hover:bg-orange-50/40">

                                        {photoPreview ? (
                                            <img
                                                src={photoPreview}
                                                alt="भक्त फोटो"
                                                className="h-full w-full rounded-lg object-cover"
                                            />
                                        ) : (
                                            <>
                                                <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-gray-300 text-white">
                                                    <User className="h-10 w-10" />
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
                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={() =>
                                        router.push('/dashboard/devotees')
                                    }
                                    className="w-full cursor-pointer rounded-lg bg-[#E5E7EB] px-7 py-2.5 text-sm font-bold text-gray-800 hover:bg-gray-300 sm:w-auto"
                                >
                                    रद्द करा
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full cursor-pointer rounded-lg bg-[#E65C19] px-7 py-2.5 text-sm font-bold text-white shadow hover:bg-[#cc4e12] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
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
