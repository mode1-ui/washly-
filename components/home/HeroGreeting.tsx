'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function HeroGreeting() {
  const [nama, setNama] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('washly_demo_user');
      if (raw) {
        const parsed = JSON.parse(raw) as { nama?: string; role?: string };
        if (parsed.nama) setNama(parsed.nama);
        if (parsed.role) setRole(parsed.role);
      }
    } catch {
      // ignore
    }
  }, []);

  return (
    <>
      {nama ? (
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-sky-950 tracking-tight leading-tight">
          Halo, <span className="text-sky-600">{nama}!</span>
        </h1>
      ) : (
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-sky-950 tracking-tight leading-tight">
          Lapor masalah laundry dalam{' '}
          <span className="text-sky-600">kurang dari 2 menit.</span>
        </h1>
      )}

      <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
        Pakaian telat diantar, tertukar, atau kurang bersih? Laporkan langsung
        lewat browser tanpa install aplikasi, dan pantau penanganannya secara
        transparan.
      </p>

      <div className="mt-7 flex flex-col sm:flex-row gap-3">
        {role === 'laundry' ? (
          <Link
            href="/laundry/laporan"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-sky-600 text-white font-semibold hover:bg-sky-700 shadow-sm transition-all"
          >
            Lihat Laporan Masuk
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <Link
            href={nama ? '/siswa/buat-laporan' : '/register'}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-sky-600 text-white font-semibold hover:bg-sky-700 shadow-sm transition-all"
          >
            + Buat Laporan Sekarang
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
        {!nama && (
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/90 text-sky-800 font-semibold border border-sky-200 hover:bg-white transition-all"
          >
            Masuk ke Akun
          </Link>
        )}
      </div>
    </>
  );
}
