
'use client';

import { useEffect, useRef, useState } from 'react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';
import useMarathiInput from '@/en-mrHooks/useMarathiInput';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const DEFAULT_PHOTO = '/images/temple.png';
const MAX_IMAGE_SIZE = 3 * 1024 * 1024;

export default function SettingsPage() {
    const [formData, setFormData] = useState({
        templeName: '',
        address: '',
        contactNumber: '',
        email: '',
    });

    const [photoPreview, setPhotoPreview] = useState(DEFAULT_PHOTO);
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [savedMessage, setSavedMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const fileInputRef = useRef(null);
    const templeNameRef = useMarathiInput(setFormData, 'templeName');
    const addressRef = useMarathiInput(setFormData, 'address');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await fetch(`${API_URL}/api/settings/temple`, {
                    credentials: 'include',
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || 'माहिती लोड करता आली नाही.');
                }

                setFormData({
                    templeName: result.data.templeName || '',
                    address: result.data.address || '',
                    contactNumber: result.data.contactNumber || '',
                    email: result.data.email || '',
                });

                if (result.data.photoData && result.data.photoContentType) {
                    setPhotoPreview(
                        `data:${result.data.photoContentType};base64,${result.data.photoData}`
                    );
                }
            } catch (error) {
                setErrorMessage(error.message || 'मंदिराची माहिती लोड करता आली नाही.');
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            setErrorMessage('कृपया JPG किंवा PNG फोटो निवडा.');
            e.target.value = '';
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setErrorMessage('फोटोचा आकार 3 MB पेक्षा जास्त नसावा.');
            e.target.value = '';
            return;
        }

        setErrorMessage('');
        setSavedMessage('');
        setSelectedPhoto(file);

        const previewUrl = URL.createObjectURL(file);
        setPhotoPreview(previewUrl);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setSavedMessage('');
        setErrorMessage('');

        try {
            let photoData = null;

            if (selectedPhoto) {
                photoData = await new Promise((resolve, reject) => {
                    const reader = new FileReader();

                    reader.onload = () => {
                        const base64 = reader.result.split(',')[1];
                        resolve(base64);
                    };

                    reader.onerror = () => reject(new Error('फोटो वाचता आला नाही.'));
                    reader.readAsDataURL(selectedPhoto);
                });
            }

            const payload = {
                ...formData,
                ...(selectedPhoto && {
                    photoData,
                    photoContentType: selectedPhoto.type,
                }),
            };

            const response = await fetch(`${API_URL}/api/settings/temple`, {
                method: 'PUT',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'माहिती जतन करता आली नाही.');
            }

            setFormData({
                templeName: result.data.templeName || '',
                address: result.data.address || '',
                contactNumber: result.data.contactNumber || '',
                email: result.data.email || '',
            });

            if (result.data.photoData && result.data.photoContentType) {
                setPhotoPreview(
                    `data:${result.data.photoContentType};base64,${result.data.photoData}`
                );
            }

            setSelectedPhoto(null);

            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

            setSavedMessage('मंदिराची माहिती यशस्वीरित्या जतन झाली आहे.');
        } catch (error) {
            setErrorMessage(error.message || 'माहिती जतन करताना त्रुटी आली.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen">
                <Sidebar />
                <div className="flex-1">
                    <Header />
                    <div className="p-6 text-center">माहिती लोड होत आहे...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-[#FDF8F3]">
            <Sidebar />

            <div className="flex-1 min-w-0">
                <Header />

                <main className="p-4 md:p-6">
                    <div className="max-w-3xl mx-auto">
                        <h1 className="text-2xl font-bold text-gray-800 mb-6">
                            मंदिराची माहिती
                        </h1>

                        <form
                            onSubmit={handleSubmit}
                            className="bg-white rounded-xl shadow-sm border border-orange-100 p-6 space-y-5"
                        >
                            <div className="flex flex-col items-center">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    onChange={handlePhotoChange}
                                    className="hidden"
                                />

                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="group relative w-36 h-36 rounded-xl overflow-hidden border-2 border-orange-200 cursor-pointer"
                                    title="मंदिराचा फोटो बदला"
                                >
                                    <img
                                        src={photoPreview}
                                        alt="Temple"
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = DEFAULT_PHOTO;
                                        }}
                                    />

                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                                        <span className="text-white text-sm font-medium">
                                            फोटो बदला
                                        </span>
                                    </div>
                                </button>

                                <p className="text-xs text-gray-500 mt-2">
                                    फोटो निवडण्यासाठी प्रतिमेवर क्लिक करा (JPG/PNG, कमाल 2 MB)
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    मंदिराचे नाव
                                </label>
                                <input
                                    ref={templeNameRef}
                                    type="text"
                                    value={formData.templeName}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            templeName: e.target.value,
                                        }))
                                    }
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    पत्ता
                                </label>
                                <input
                                    ref={addressRef}
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            address: e.target.value,
                                        }))
                                    }
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    संपर्क क्रमांक
                                </label>
                                <input
                                    type="tel"
                                    value={formData.contactNumber}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            contactNumber: e.target.value,
                                        }))
                                    }
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    ईमेल
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            email: e.target.value,
                                        }))
                                    }
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                                />
                            </div>

                            {errorMessage && (
                                <p className="text-sm text-red-600">{errorMessage}</p>
                            )}

                            {savedMessage && (
                                <p className="text-sm text-green-600">{savedMessage}</p>
                            )}

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white font-medium px-6 py-2.5 rounded-lg transition"
                                >
                                    {saving ? 'जतन होत आहे...' : 'माहिती जतन करा'}
                                </button>
                            </div>
                        </form>
                    </div>
                </main>
            </div>
        </div>
    );
}
