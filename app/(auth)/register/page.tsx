'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode, demoRegister } from '@/lib/demo-auth';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function RegisterPage() {
  const router = useRouter();
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'siswa' | 'laundry'>('siswa');
  const [kelasAsrama, setKelasAsrama] = useState('');
  const [namaLaundry, setNamaLaundry] = useState('');
  const [noHp, setNoHp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const lowerEmail = email.trim().toLowerCase();
    if (role === 'laundry' && !lowerEmail.endsWith('@gmail.com')) {
      setError('Akun Pihak Laundry harus menggunakan email @gmail.com.');
      setLoading(false);
      return;
    }
    if (
      role === 'siswa' &&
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
      demoRegister({
        nama,
        email,
        role,
        kelas_asrama: role === 'siswa' ? kelasAsrama : undefined,
        no_hp: noHp || undefined,
      });
      setSuccess(true);
      setLoading(false);
      setTimeout(() => {
        window.location.href = role === 'laundry' ? '/laundry' : '/siswa';
      }, 600);
      return;
    }

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nama, role },
      },
    });

    if (signUpError || !data.user) {
      setError(signUpError?.message ?? 'Gagal mendaftar. Coba lagi.');
      setLoading(false);
      return;
    }

    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      nama,
      role,
      kelas_asrama: role === 'siswa' ? kelasAsrama : null,
      no_hp: noHp || null,
    });

    if (profileError) {
      setError('Akun dibuat, namun gagal menyimpan profil.');
      setLoading(false);
      return;
    }

    if (role === 'laundry' && namaLaundry.trim()) {
      await supabase.from('laundry_vendors').insert({
        nama_laundry: namaLaundry.trim(),
        kontak: noHp || email,
        pemilik_id: data.user.id,
      });
    }

    setSuccess(true);
    setLoading(false);
    setTimeout(() => {
      router.push(role === 'laundry' ? '/laundry' : '/siswa');
      router.refresh();
    }, 1000);
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mx-auto mb-3">
              <UserPlus className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-sky-950">
              Daftar Akun WASHLY
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Pilih peran Anda untuk mulai menggunakan WASHLY.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Pendaftaran berhasil! Mengalihkan ke dashboard...</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            {/* Role Selector */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Daftar Sebagai
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('siswa')}
                  className={`py-2.5 px-4 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                    role === 'siswa'
                      ? 'bg-[#3478C6] text-white border-[#3478C6] shadow-xs'
                      : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                  }`}
                >
                  Siswa
                </button>
                <button
                  type="button"
                  onClick={() => setRole('laundry')}
                  className={`py-2.5 px-4 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                    role === 'laundry'
                      ? 'bg-[#3478C6] text-white border-[#3478C6] shadow-xs'
                      : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                  }`}
                >
                  Pihak Laundry
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Kayyisa Ahmad"
                className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>

            {role === 'siswa' ? (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Kelas / Asrama
                </label>
                <input
                  type="text"
                  required
                  value={kelasAsrama}
                  onChange={(e) => setKelasAsrama(e.target.value)}
                  placeholder="Contoh: 11 IPA / Asrama Putri B"
                  className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Nama Vendor Laundry
                </label>
                <input
                  type="text"
                  required
                  value={namaLaundry}
                  onChange={(e) => setNamaLaundry(e.target.value)}
                  placeholder="Contoh: Laundry Bersih Jaya"
                  className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                No. HP / WhatsApp
              </label>
              <input
                type="tel"
                value={noHp}
                onChange={(e) => setNoHp(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@sekolah.sch.id"
                className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Kata Sandi
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="font-semibold text-sky-600 hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </Card>
      </main>
      <Footer />
    </>
  );
}
