'use client';

import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <>
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="max-w-md w-full text-center py-10">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h1 className="text-2xl font-extrabold text-sky-950">
            Terjadi Kesalahan
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Mohon maaf, ada kendala saat memuat halaman ini. Silakan coba lagi.
          </p>
          <div className="mt-6">
            <Button onClick={reset}>
              <RefreshCw className="w-4 h-4" />
              Muat Ulang
            </Button>
          </div>
        </Card>
      </main>
      <Footer />
    </>
  );
}
