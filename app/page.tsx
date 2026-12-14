import Link from 'next/link';
import {
  Clock,
  Camera,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { HeroGreeting } from '@/components/home/HeroGreeting';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        {/* Hero Section dengan Background Header Wave & Bubbles */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="relative overflow-hidden bg-gradient-to-br from-sky-100 via-blue-50 to-white border border-sky-200/80 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-sm">
            {/* Decorative Bubbles */}
            <div className="pointer-events-none absolute -top-10 -right-10 w-48 h-48 rounded-full bg-sky-200/40 blur-xl" />
            <div className="pointer-events-none absolute top-12 right-24 w-16 h-16 rounded-full bg-white/70 border border-sky-200/60 shadow-inner" />
            <div className="pointer-events-none absolute bottom-10 right-12 w-10 h-10 rounded-full bg-white/80 border border-sky-200/60" />
            <div className="pointer-events-none absolute bottom-20 right-48 w-6 h-6 rounded-full bg-sky-200/60" />

            {/* Decorative Bottom Wave */}
            <svg
              className="pointer-events-none absolute bottom-0 left-0 w-full h-20 text-sky-200/40"
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
            >
              <path
                fill="currentColor"
                d="M0,64 C240,120 480,0 720,64 C960,128 1200,16 1440,64 L1440,120 L0,120 Z"
              />
            </svg>

            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-sky-700 text-xs font-semibold shadow-2xs mb-4 border border-sky-100">
                <Sparkles className="w-3.5 h-3.5" />
                Khusus Siswa & Pihak Laundry Sekolah
              </span>
              <HeroGreeting />
            </div>
          </div>
        </section>

        {/* 3 Keunggulan Utama */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <Card>
              <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6" />
              </div>
              <h2 className="font-bold text-lg text-slate-900">
                Lapor Cepat &lt; 2 Menit
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Form ringkas yang ramah di HP. Pilih kategori masalah, tulis
                keluhan, dan kirim kapan saja.
              </p>
            </Card>

            <Card>
              <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
                <Camera className="w-6 h-6" />
              </div>
              <h2 className="font-bold text-lg text-slate-900">
                Bukti Foto & Respon Jelas
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Siswa dan pihak laundry bisa saling mengirim foto, nota, atau
                jadwal antar baru dalam satu tempat.
              </p>
            </Card>

            <Card>
              <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="font-bold text-lg text-slate-900">
                Status Transparan
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Pantau setiap tahap dari Dikirim, Diterima, Diproses, hingga
                Selesai dengan konfirmasi siswa.
              </p>
            </Card>
          </div>
        </section>

        {/* Preview Alur Status */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
          <Card className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-sky-600" />
                Alur Penanganan Terpantau
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Setiap laporan memiliki kode unik dan riwayat status yang jelas.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status="dikirim" />
              <span className="text-slate-300">→</span>
              <StatusBadge status="diterima" />
              <span className="text-slate-300">→</span>
              <StatusBadge status="diproses" />
              <span className="text-slate-300">→</span>
              <StatusBadge status="menunggu_konfirmasi" />
              <span className="text-slate-300">→</span>
              <StatusBadge status="selesai" />
            </div>
          </Card>
        </section>
      </main>
      <Footer />
    </>
  );
}
