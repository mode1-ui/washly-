import Link from 'next/link';
import { Home, SearchX } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="max-w-md w-full text-center py-10">
          <SearchX className="w-12 h-12 text-sky-400 mx-auto mb-3" />
          <h1 className="text-2xl font-extrabold text-sky-950">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3478C6] text-white text-sm font-semibold hover:bg-sky-700"
          >
            <Home className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
        </Card>
      </main>
      <Footer />
    </>
  );
}
