import Link from 'next/link';
import { HelpCircle, FilePlus2, CheckCircle2, MessageSquare } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';

export default function BantuanPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Card className="bg-gradient-to-r from-sky-100/80 via-white to-blue-50">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-sky-950 flex items-center gap-2">
            <HelpCircle className="w-7 h-7 text-[#3478C6]" />
            Panduan Penggunaan WASHLY
          </h1>
          <p className="text-slate-600 mt-1">
            Lapor cepat dalam kurang dari 2 menit, pantau statusnya secara transparan.
          </p>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <FilePlus2 className="w-6 h-6 text-[#3478C6] mb-3" />
            <h2 className="font-bold text-slate-900">1. Buat Laporan</h2>
            <p className="text-sm text-slate-600 mt-1">
              Masuk sebagai siswa, pilih vendor (Clinic Clean / Washly), pilih kategori masalah, lalu unggah foto bukti.
            </p>
          </Card>

          <Card>
            <MessageSquare className="w-6 h-6 text-[#3478C6] mb-3" />
            <h2 className="font-bold text-slate-900">2. Pantau & Diskusi</h2>
            <p className="text-sm text-slate-600 mt-1">
              Pihak laundry akan membalas dengan bukti/solusi. Notifikasi muncul otomatis di ikon lonceng.
            </p>
          </Card>

          <Card>
            <CheckCircle2 className="w-6 h-6 text-emerald-600 mb-3" />
            <h2 className="font-bold text-slate-900">3. Konfirmasi & Rating</h2>
            <p className="text-sm text-slate-600 mt-1">
              Jika masalah sudah beres, klik &ldquo;Konfirmasi Selesai&rdquo; dan berikan rating 1–5 bintang.
            </p>
          </Card>
        </div>

        <Card className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-slate-900">Siap melapor?</h3>
            <p className="text-sm text-slate-600">
              Langsung buat laporan baru atau cek status laporan Anda.
            </p>
          </div>
          <Link
            href="/siswa/buat-laporan"
            className="px-5 py-2.5 rounded-full bg-[#3478C6] text-white text-sm font-semibold hover:bg-sky-700"
          >
            + Buat Laporan
          </Link>
        </Card>
      </main>
      <Footer />
    </>
  );
}
