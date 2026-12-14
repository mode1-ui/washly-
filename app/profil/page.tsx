'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, LogOut, Save, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode, demoLogout } from '@/lib/demo-auth';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function ProfilPage() {
  const router = useRouter();
  const [nama, setNama] = useState('');
  const [kelasAsrama, setKelasAsrama] = useState('');
  const [noHp, setNoHp] = useState('');
  const [role, setRole] = useState('siswa');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      if (isDemoMode()) {
        const raw = localStorage.getItem('washly_demo_user');
        if (!raw) {
          router.push('/login');
          return;
        }
        const demo = JSON.parse(raw);
        setNama(demo.nama ?? '');
        setKelasAsrama(demo.kelas_asrama ?? '');
        setNoHp(demo.no_hp ?? '');
        setRole(demo.role ?? 'siswa');
        setLoading(false);
        return;
      }

      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data) {
        setNama(data.nama ?? '');
        setKelasAsrama(data.kelas_asrama ?? '');
        setNoHp(data.no_hp ?? '');
        setRole(data.role ?? 'siswa');
      }
      setLoading(false);
    }
    loadProfile();
  }, [router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    if (isDemoMode()) {
      const raw = localStorage.getItem('washly_demo_user');
      if (raw) {
        const demo = JSON.parse(raw);
        const updatedUser = {
          ...demo,
          nama,
          kelas_asrama: kelasAsrama || undefined,
          no_hp: noHp || undefined,
        };
        localStorage.setItem('washly_demo_user', JSON.stringify(updatedUser));
        if (demo.email) {
          const accounts = JSON.parse(
            localStorage.getItem('washly_demo_accounts') ?? '{}'
          );
          accounts[demo.email.toLowerCase()] = updatedUser;
          localStorage.setItem(
            'washly_demo_accounts',
            JSON.stringify(accounts)
          );
        }
        setSaved(true);
      }
      setSaving(false);
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await supabase
        .from('profiles')
        .update({
          nama,
          kelas_asrama: kelasAsrama || null,
          no_hp: noHp || null,
        })
        .eq('id', user.id);
      setSaved(true);
    }
    setSaving(false);
  }

  async function handleLogout() {
    if (isDemoMode()) {
      demoLogout();
      window.location.href = '/login';
      return;
    }
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8">
        <Card>
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-sky-950">
                  Profil Saya
                </h1>
                <span className="inline-block text-xs font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-700">
                  {role}
                </span>
              </div>
            </div>

            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
              Keluar
            </Button>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Memuat profil...</p>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              {saved && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Profil berhasil diperbarui.
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>

              {role === 'siswa' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Kelas / Asrama
                  </label>
                  <input
                    type="text"
                    value={kelasAsrama}
                    onChange={(e) => setKelasAsrama(e.target.value)}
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
                  className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <Button type="submit" disabled={saving}>
                <Save className="w-4 h-4" />
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </form>
          )}
        </Card>
      </main>
      <Footer />
    </>
  );
}
