
'use client';

import { useState, useRef, useEffect } from 'react';
import { User, Settings, LogOut, ChevronDown, Menu } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useDashboardUI } from '@/app/dashboard/DashboardUIContext';

export default function Header() {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const { setSidebarOpen } = useDashboardUI();

    const router = useRouter();
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLogout = async () => {
        try {
            setIsLoggingOut(true);

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`,
                {
                    method: 'POST',
                    credentials: 'include',
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Logout failed');
            }

            setIsOpen(false);
            router.replace('/');
            router.refresh();

        } catch (error) {
            console.error('Logout error:', error);
            alert('Logout failed. Please try again.');
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <header className="h-14 bg-gradient-to-r from-[#FFF6EB] via-[#FDE8D3] to-[#FFF6EB] border-b border-orange-200 px-3 sm:px-6 flex items-center justify-between no-print">

            {/* Mobile hamburger */}
            <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg text-[#6E1414] hover:bg-orange-100 transition"
                aria-label="Open navigation menu"
            >
                <Menu size={25} />
            </button>

            {/* Desktop spacer */}
            <div className="hidden lg:block" />

            <div className="relative" ref={menuRef}>

                {/* ADMIN BUTTON */}
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 bg-white/80 px-2.5 sm:px-3.5 py-1.5 rounded-full border border-orange-200 shadow-sm hover:bg-white transition"
                >
                    <img
                        src="/images/dadaji.png"
                        alt="Admin"
                        className="w-7 h-6 rounded-full object-cover border border-orange-400"
                    />

                    <span className="text-sm font-semibold text-gray-800">
                        Admin
                    </span>

                    <ChevronDown
                        size={15}
                        className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                </button>

                {/* DROPDOWN MENU */}
                {isOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-lg border border-orange-100 py-2 z-50">

                        <div className="px-4 py-2 border-b border-gray-100">
                            <p className="text-sm font-semibold text-gray-800">
                                Admin
                            </p>
                            <p className="text-xs text-gray-500">
                                Administrator
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                setIsOpen(false);
                                router.push('/dashboard/settings');
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50"
                        >
                            <User size={17} />
                            Admin Profile
                        </button>

                        <button
                            onClick={() => {
                                setIsOpen(false);
                                router.push('/dashboard/settings');
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50"
                        >
                            <Settings size={17} />
                            Settings
                        </button>

                        <div className="border-t border-gray-100 my-1" />

                        <button
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                            <LogOut size={17} />
                            {isLoggingOut ? 'Logging out...' : 'Logout'}
                        </button>

                    </div>
                )}
            </div>
        </header>
    );
}
