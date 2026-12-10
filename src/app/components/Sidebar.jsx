'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
} from 'lucide-react';

const menuItems = [
  { name: 'डॅशबोर्ड', href: '/dashboard', icon: Home },
  { name: 'भक्तांची माहिती', href: '/dashboard/devotees', icon: Users },
  { name: 'देणगी नोंदणी', href: '/dashboard/donations/add', icon: HandCoins },
  { name: 'देणगी इतिहास', href: '/dashboard/donations', icon: History },
  { name: 'पावती व्यवस्थापन', href: '/dashboard/donations/print', icon: Receipt },
  { name: 'देणगी प्रकार', href: '/dashboard/donation-types', icon: Tags },
  { name: 'खर्च व्यवस्थापन', href: '/dashboard/expenses', icon: Wallet },
  { name: 'अहवाल / रिपोर्ट्स', href: '/dashboard/reports', icon: BarChart3 },
  { name: 'कर्मचारी', href: '/dashboard/users', icon: UserCog },
  { name: 'सेटिंग्ज', href: '/dashboard/settings', icon: Settings },
  { name: 'Login', href: '/', icon: UserKey },
];


export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gradient-to-b from-[#6E1414] to-[#4A0D0D] text-white min-h-screen flex flex-col shadow-xl no-print">
      {/* Brand Header */}
      <div className="p-4 flex items-center gap-3 border-b border-red-900/60 bg-[#5C1010]">
        <img
          src="/images/dadaji.png"
          alt=""
          className="w-10 h-10 rounded-full border border-orange-300 object-cover bg-white"
        />
        <span className="font-bold text-lg tracking-wide text-amber-50">
          जय श्री दादाजी, सांगवी
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-5 py-3 text-sm font-medium transition-all ${isActive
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
  );
}