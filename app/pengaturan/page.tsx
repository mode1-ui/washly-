'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Settings, User, Bell, LogOut } from 'lucide-react';
import { demoLogout, isDemoMode } from '@/lib/demo-auth';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function PengaturanPage() {
  const [notifEnabled, setNotifEnabled] = useState(true);

  async function handleLogout() {
    if (isDemoMode()) {
      demoLogout();
      window.location.href = '/login';
      return;
    }
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = '/login';
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Card>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
              <Settings className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-sky-950">
                Pengaturan
              </h1>
              <p className="text-sm text-slate-600">
                Kelola akun dan preferensi aplikasi WASHLY Anda.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <Link
              href="/profil"
              className="flex items-center justify-between p-4 rounded-2xl border border-sky-100 hover:bg-sky-50/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-[#3478C6]" />
                <div>
                  <p className="font-semibold text-slate-900">Profil Akun</p>
                  <p className="text-xs text-slate-500">
                    Ubah nama, kelas/asrama, dan nomor HP
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-sky-600">Buka →</span>
            </Link>

            <div className="flex items-center justify-between p-4 rounded-2xl border border-sky-100">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-[#3478C6]" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Notifikasi Realtime
                  </p>
                  <p className="text-xs text-slate-500">
                    Tampilkan pembaruan status & balasan otomatis
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNotifEnabled(!notifEnabled)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  notifEnabled
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {notifEnabled ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>

            <div className="pt-2">
              <Button variant="outline" onClick={handleLogout} className="w-full">
                <LogOut className="w-4 h-4" />
                Keluar dari Akun
              </Button>
            </div>
          </div>
        </Card>
      </main>
      <Footer />
    </>
  );
}
