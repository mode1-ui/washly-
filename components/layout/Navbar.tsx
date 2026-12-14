'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Home,
  FileText,
  BarChart2,
  Settings,
  User,
  ChevronDown,
  Bell,
  Menu,
  X,
} from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/siswa/laporan', label: 'Laporan', icon: FileText },
  { href: '/siswa/riwayat', label: 'Riwayat', icon: BarChart2 },
  { href: '/pengaturan', label: 'Pengaturan', icon: Settings },
];

function WashlyLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center shrink-0">
      <svg
        viewBox="0 0 64 36"
        className={compact ? 'w-11 h-6' : 'w-14 h-8'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Bubbles */}
        <circle cx="16" cy="12" r="4" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="1.2" />
        <circle cx="24" cy="7" r="2.5" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1" />
        <circle cx="48" cy="11" r="3.5" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="1.2" />
        <circle cx="41" cy="6" r="2" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1" />
        {/* Hanger */}
        <path
          d="M32 9C32 6.8 33.8 5 36 5C38.2 5 40 6.8 40 9C40 10.8 38.7 12.2 37 12.7L32 14.5L13 26.5C11.8 27.3 12.4 29 13.8 29H50.2C51.6 29 52.2 27.3 51 26.5L32 14.5"
          stroke="#1E4E8C"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`font-extrabold tracking-wide text-[#1E4E8C] leading-none ${
          compact ? 'text-xs' : 'text-sm sm:text-base'
        }`}
      >
        WASHLY
      </span>
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const { notifications, unreadCount, markAllRead } = useNotifications();

  useEffect(() => {
    try {
      const raw = localStorage.getItem('washly_demo_user');
      if (raw) {
        const parsed = JSON.parse(raw) as { role?: string };
        if (parsed.role) setUserRole(parsed.role);
      }
    } catch {
      // ignore
    }
  }, []);

  const navItems = NAV_ITEMS.map((item) => {
    if (userRole === 'laundry') {
      if (item.label === 'Laporan') return { ...item, href: '/laundry/laporan' };
      if (item.label === 'Riwayat') return { ...item, href: '/laundry' };
    }
    return item;
  });

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 space-y-3">
      {/* 1. Header Banner (sesuai gambar referensi) */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-sky-200/80 bg-gradient-to-r from-sky-200/75 via-sky-50 to-sky-100/80 shadow-sm px-5 sm:px-8 py-4 sm:py-5">
        {/* Decorative Waves */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
          viewBox="0 0 1200 180"
          preserveAspectRatio="none"
        >
          <path
            fill="#BAE6FD"
            fillOpacity="0.45"
            d="M0,120 C220,40 420,160 680,90 C920,25 1060,130 1200,80 L1200,180 L0,180 Z"
          />
          <path
            fill="#7DD3FC"
            fillOpacity="0.3"
            d="M0,145 C300,90 540,175 840,120 C1020,85 1120,140 1200,115 L1200,180 L0,180 Z"
          />
        </svg>

        {/* Decorative Soap Bubbles */}
        <div className="pointer-events-none absolute -left-4 bottom-1 w-14 h-14 rounded-full bg-white/40 border border-white/70 shadow-inner" />
        <div className="pointer-events-none absolute right-24 top-2 w-12 h-12 rounded-full bg-white/45 border border-white/80 shadow-inner" />
        <div className="pointer-events-none absolute right-8 top-6 w-16 h-16 rounded-full bg-white/35 border border-white/75 shadow-inner" />
        <div className="pointer-events-none absolute right-44 bottom-3 w-7 h-7 rounded-full bg-white/50 border border-white/80" />

        <div className="relative z-10 flex flex-wrap items-center gap-4 sm:gap-6">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <WashlyLogo />
          </Link>

          <div className="h-10 w-px bg-sky-700/25 hidden sm:block" />

          <Image
            src="/images/al-azhar-logo.png"
            alt="Al Azhar International Islamic Boarding School"
            width={280}
            height={52}
            className="h-9 sm:h-11 w-auto object-contain"
            priority
          />
        </div>
      </div>

      {/* 2. Floating Pill Navbar (sesuai gambar referensi) */}
      <header className="relative z-40 rounded-full border border-sky-200/90 bg-gradient-to-r from-sky-100/80 via-white/95 to-sky-100/80 backdrop-blur-md shadow-sm px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
        {/* Left: WASHLY Logo */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <WashlyLogo compact />
          </Link>
          <div className="h-7 w-px bg-sky-700/20 hidden sm:block" />
        </div>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-2 lg:gap-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[#3478C6] text-white shadow-sm'
                    : 'text-[#1E4E8C] hover:bg-sky-100/70'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Notifications + User Profile + Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              aria-label="Notifikasi"
              className="relative p-2 rounded-full text-[#1E4E8C] hover:bg-sky-100/70 transition-colors cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-sky-200 bg-white shadow-lg p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-sky-100">
                  <span className="text-sm font-bold text-sky-950">
                    Notifikasi
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
                    >
                      Tandai dibaca
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    Belum ada notifikasi baru.
                  </p>
                ) : (
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {notifications.map((n) => (
                      <Link
                        key={n.id}
                        href={n.href || `/siswa/laporan/${n.reportId}`}
                        onClick={() => setNotifOpen(false)}
                        className={`block p-2.5 rounded-xl text-xs transition-colors ${
                          n.read
                            ? 'bg-slate-50 text-slate-600'
                            : 'bg-sky-50 text-sky-950 font-medium'
                        }`}
                      >
                        <div className="flex justify-between gap-2">
                          <span className="font-bold">{n.title}</span>
                          <span className="text-[10px] text-slate-400">
                            {n.createdAt}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-2">{n.message}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="h-7 w-px bg-sky-700/20 hidden sm:block" />
          <Link
            href="/profil"
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full hover:bg-sky-100/70 transition-colors"
            title="Profil Saya"
          >
            <span className="w-8 h-8 rounded-full bg-sky-100 border border-sky-200 text-[#3478C6] flex items-center justify-center">
              <User className="w-4 h-4" />
            </span>
            <ChevronDown className="w-4 h-4 text-[#1E4E8C]" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-full text-[#1E4E8C] hover:bg-sky-100/70 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="md:hidden rounded-2xl border border-sky-200 bg-white/95 backdrop-blur-md shadow-md p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold ${
                  isActive
                    ? 'bg-[#3478C6] text-white'
                    : 'text-[#1E4E8C] hover:bg-sky-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
