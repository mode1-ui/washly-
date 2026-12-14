import Link from 'next/link';
import { FilePlus2, ClipboardList, User } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';

export default function SiswaDashboardPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Card className="bg-gradient-to-r from-sky-100/80 via-white to-blue-50">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-sky-950">
            Dashboard Siswa
          </h1>
          <p className="text-slate-600 mt-1">
            Laporkan masalah laundry dan pantau penyelesaiannya secara transparan.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/siswa/buat-laporan"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3478C6] text-white font-semibold hover:bg-sky-700 shadow-sm"
            >
              <FilePlus2 className="w-4 h-4" />
              + Buat Laporan
            </Link>
            <Link
              href="/siswa/laporan"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-sky-800 font-semibold border border-sky-200 hover:bg-sky-50"
            >
              <ClipboardList className="w-4 h-4" />
              Laporan Saya
            </Link>
            <Link
              href="/profil"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-slate-700 font-semibold border border-sky-200 hover:bg-sky-50"
            >
              <User className="w-4 h-4" />
              Profil
            </Link>
          </div>
        </Card>
      </main>
      <Footer />
    </>
  );
}
