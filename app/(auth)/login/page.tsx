'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogIn, Mail, Lock, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode, demoLogin } from '@/lib/demo-auth';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'siswa' | 'laundry'>('siswa');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const lowerEmail = email.trim().toLowerCase();
    if (selectedRole === 'laundry' && !lowerEmail.endsWith('@gmail.com')) {
      setError('Akun Pihak Laundry harus menggunakan email @gmail.com.');
      setLoading(false);
      return;
    }
    if (
      selectedRole === 'siswa' &&
      !lowerEmail.endsWith('@smpialazhar51iibs.sch.id') &&
      !lowerEmail.endsWith('@smaialazhar28iibs.sch.id')
    ) {
      setError(
        'Akun Siswa harus menggunakan email @smpialazhar51iibs.sch.id atau @smaialazhar28iibs.sch.id.'
      );
      setLoading(false);
      return;
    }

    if (isDemoMode()) {
      const user = demoLogin(email, selectedRole);
      setLoading(false);
      if (user.role === 'admin') window.location.href = '/admin';
      else if (user.role === 'laundry') window.location.href = '/laundry';
      else window.location.href = '/siswa';
      return;
    }

    const supabase = createClient();
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError('Email atau kata sandi salah. Silakan coba lagi.');
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    const role = profile?.role ?? 'siswa';
    if (role === 'admin') router.push('/admin');
    else if (role === 'laundry') router.push('/laundry');
    else router.push('/siswa');

    router.refresh();
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mx-auto mb-3">
              <LogIn className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-sky-950">
              Masuk ke WASHLY
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Pantau dan laporkan masalah laundry dengan mudah.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Masuk Sebagai
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRole('siswa')}
                  className={`py-2 px-3 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                    selectedRole === 'siswa'
                      ? 'bg-[#3478C6] text-white border-[#3478C6]'
                      : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                  }`}
                >
                  Siswa
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('laundry')}
                  className={`py-2 px-3 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                    selectedRole === 'laundry'
                      ? 'bg-[#3478C6] text-white border-[#3478C6]'
                      : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                  }`}
                >
                  Pihak Laundry
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@sekolah.sch.id"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  Kata Sandi
                </label>
                <Link
                  href="/reset-password"
                  className="text-xs font-semibold text-sky-600 hover:underline"
                >
                  Lupa kata sandi?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading ? 'Memproses...' : 'Masuk'}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Belum punya akun?{' '}
            <Link
              href="/register"
              className="font-semibold text-sky-600 hover:underline"
            >
              Daftar sekarang
            </Link>
          </p>
        </Card>
      </main>
      <Footer />
    </>
  );
}
