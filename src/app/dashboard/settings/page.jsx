'use client';

import { useState } from 'react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

export default function SettingsPage() {
    const [formData, setFormData] = useState({
        templeName: 'जय श्री दादाजी, सांगवी',
        address: 'सांगवी, ता. नाशिक, जि. नाशिक',
        contactNumber: '9876543210',
        email: 'info@dadajisangvi.org',
        photoUrl: '/images/temple.png',
    });
    const [savedMessage, setSavedMessage] = useState('');

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const previewUrl = URL.createObjectURL(file);
        setFormData((prev) => ({ ...prev, photoUrl: previewUrl }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Connect to settings/temple API endpoint here
        setSavedMessage('मंदिराची माहिती यशस्वीरित्या जतन झाली आहे.');
        setTimeout(() => setSavedMessage(''), 3000);
    };

    return (
        <>
            <Header />

            <div className="flex min-h-screen bg-orange-50/30">
                <Sidebar />

                <main className="flex-1 min-w-0 p-4 md:p-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 max-w-4xl">
                        <h1 className="text-2xl font-bold text-gray-900 mb-6">मंदिर प्रोफ़ाईल / सेटिंग्ज</h1>

                        {savedMessage && (
                            <div className="mb-5 px-4 py-3 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm font-semibold">
                                {savedMessage}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                                {/* Left Temple Photo & Change Button */}
                                <div className="flex flex-col items-center">
                                    <div className="w-40 h-40 rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-gray-50">
                                        <img
                                            src={formData.photoUrl}
                                            alt="मंदिर फोटो"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    <label className="mt-3 inline-flex items-center justify-center px-5 py-2 rounded-lg bg-[#E5E7EB] hover:bg-gray-300 text-gray-800 font-bold text-sm cursor-pointer transition">
                                        फोटो बदला
                                        <input
                                            type="file"
                                            accept="image/png,image/jpeg"
                                            onChange={handlePhotoChange}
                                            className="hidden"
                                        />
                                    </label>
                                </div>

                                {/* Right Form Fields */}
                                <div className="lg:col-span-2 space-y-5">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">
                                            मंदिराचे नाव <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.templeName}
                                            onChange={(e) => setFormData({ ...formData, templeName: e.target.value })}
                                            className="sm:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">
                                            पत्ता <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            className="sm:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">संपर्क नंबर</label>
                                        <input
                                            type="tel"
                                            value={formData.contactNumber}
                                            onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                                            className="sm:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                        <label className="font-semibold text-gray-700">ईमेल</label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="sm:col-span-2 border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Save Button */}
                            <div className="flex justify-end pt-4 border-t border-gray-100">
                                <button
                                    type="submit"
                                    className="px-7 py-2.5 rounded-lg bg-[#E65C19] hover:bg-[#cc4e12] text-white font-bold text-sm shadow cursor-pointer"
                                >
                                    बदल जतन करा
                                </button>
                            </div>
                        </form>
                    </div>
                </main>
            </div>
        </>
    );
}