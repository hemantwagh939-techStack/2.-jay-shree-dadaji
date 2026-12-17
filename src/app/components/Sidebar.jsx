
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDashboardUI } from '@/app/dashboard/DashboardUIContext';
import {
    Home,
    Users,
    HandCoins,
    History,
    Receipt,
    Tags,
    Wallet,
    BarChart3,
    UserCog,
    Settings,
    UserKey,
    X,
} from 'lucide-react';

const menuItems = [
    { name: 'डॅशबोर्ड', href: '/dashboard', icon: Home },
    { name: 'भक्तांची माहिती', href: '/dashboard/devotees', icon: Users },
    { name: 'देणगी नोंदणी', href: '/dashboard/donations/add', icon: HandCoins },
    { name: 'देणगी इतिहास', href: '/dashboard/donations', icon: History },
    { name: 'पावती व्यवस्थापन', href: '/dashboard/donations/print', icon: Receipt },
    { name: 'देणगी प्रकार', href: '/dashboard/donation-types', icon: Tags },
    { name: 'खर्च व्यवस्थापन', href: '/dashboard/expenses', icon: Wallet },
    { name: 'खर्चाचे प्रकार', href: '/dashboard/expense-categories', icon: Tags },
    { name: 'अहवाल / रिपोर्ट्स', href: '/dashboard/reports', icon: BarChart3 },
    { name: 'कर्मचारी', href: '/dashboard/users', icon: UserCog },
    { name: 'सेटिंग्ज', href: '/dashboard/settings', icon: Settings },
    { name: 'Login', href: '/', icon: UserKey },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { sidebarOpen, setSidebarOpen } = useDashboardUI();

    return (
        <>
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside
                className={`
                    fixed inset-y-0 left-0 z-50
                    w-64 bg-gradient-to-b from-[#6E1414] to-[#4A0D0D]
                    text-white flex flex-col shadow-xl no-print
                    transform transition-transform duration-300
                    lg:sticky lg:top-0 lg:translate-x-0 lg:min-h-screen
                    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                `}
            >
                {/* Brand Header */}
                <div className="p-4 flex items-center gap-3 border-b border-red-900/60 bg-[#5C1010]">
                    <img
                        src="/images/dadaji.png"
                        alt=""
                        className="w-10 h-10 rounded-full border border-orange-300 object-cover bg-white"
                    />

                    <span className="font-bold text-lg tracking-wide text-amber-50 flex-1">
                        जय श्री दादाजी, सांगवी
                    </span>

                    {/* Mobile close button */}
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden p-2 rounded-lg hover:bg-white/10"
                        aria-label="Close navigation menu"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 py-3 space-y-1 overflow-y-auto">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 px-5 py-3 text-sm font-medium transition-all ${
                                    isActive
                                        ? 'bg-gradient-to-r from-[#E65C19] to-[#C8430E] text-white shadow-md border-l-4 border-amber-300'
                                        : 'text-orange-100/90 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Icon className="w-5 h-5 shrink-0" />
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}
