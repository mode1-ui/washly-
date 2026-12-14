-- ============================================================================
-- WASHLY — Initial Database Schema & Row Level Security (Milestone 1)
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('siswa', 'laundry', 'admin')) DEFAULT 'siswa',
  kelas_asrama TEXT,
  no_hp TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Laundry Vendors
CREATE TABLE IF NOT EXISTS public.laundry_vendors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama_laundry TEXT NOT NULL,
  kontak TEXT,
  pemilik_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Orders (opsional, untuk menautkan laporan ke cucian)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  siswa_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES public.laundry_vendors(id) ON DELETE CASCADE,
  tgl_masuk DATE NOT NULL DEFAULT CURRENT_DATE,
  estimasi_selesai DATE,
  deskripsi_item TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Reports
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kode_laporan TEXT NOT NULL UNIQUE,
  siswa_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES public.laundry_vendors(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  kategori TEXT NOT NULL CHECK (kategori IN ('telat', 'hilang', 'rusak', 'tertukar', 'lainnya')),
  judul TEXT NOT NULL,
  deskripsi TEXT NOT NULL,
  status TEXT NOT NULL CHECK (
    status IN ('dikirim', 'diterima', 'diproses', 'menunggu_konfirmasi', 'selesai', 'ditolak', 'eskalasi')
  ) DEFAULT 'dikirim',
  prioritas TEXT NOT NULL CHECK (prioritas IN ('rendah', 'sedang', 'tinggi')) DEFAULT 'sedang',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Report Attachments
CREATE TABLE IF NOT EXISTS public.report_attachments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  uploader_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  tipe TEXT NOT NULL CHECK (tipe IN ('foto', 'nota', 'dokumen')) DEFAULT 'foto',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Report Responses
CREATE TABLE IF NOT EXISTS public.report_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  penulis_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pesan TEXT NOT NULL,
  tipe TEXT NOT NULL CHECK (tipe IN ('balasan', 'solusi', 'data_pendukung')) DEFAULT 'balasan',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Status Logs
CREATE TABLE IF NOT EXISTS public.status_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  status_lama TEXT,
  status_baru TEXT NOT NULL,
  diubah_oleh UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  catatan TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Ratings
CREATE TABLE IF NOT EXISTS public.ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL UNIQUE REFERENCES public.reports(id) ON DELETE CASCADE,
  skor INTEGER NOT NULL CHECK (skor >= 1 AND skor <= 5),
  komentar TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laundry_vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.status_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;

-- Helper function to check user role
CREATE OR REPLACE FUNCTION public.get_user_role(uid UUID)
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = uid;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.get_user_role(auth.uid()) = 'admin');

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Laundry vendors policies
CREATE POLICY "Anyone authenticated can view vendors" ON public.laundry_vendors
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin or owner can manage vendors" ON public.laundry_vendors
  FOR ALL USING (
    pemilik_id = auth.uid() OR public.get_user_role(auth.uid()) = 'admin'
  );

-- Reports policies (Siswa sees own, Laundry sees vendor's, Admin sees all)
CREATE POLICY "Reports visibility" ON public.reports
  FOR SELECT USING (
    siswa_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.laundry_vendors v
      WHERE v.id = vendor_id AND v.pemilik_id = auth.uid()
    )
    OR public.get_user_role(auth.uid()) = 'admin'
  );

CREATE POLICY "Siswa can create reports" ON public.reports
  FOR INSERT WITH CHECK (siswa_id = auth.uid());

CREATE POLICY "Authorized users can update reports" ON public.reports
  FOR UPDATE USING (
    siswa_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.laundry_vendors v
      WHERE v.id = vendor_id AND v.pemilik_id = auth.uid()
    )
    OR public.get_user_role(auth.uid()) = 'admin'
  );

-- ============================================================================
-- Storage Bucket: bukti-laporan
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('bukti-laporan', 'bukti-laporan', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users can upload bukti-laporan"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'bukti-laporan');

CREATE POLICY "Authenticated users can view bukti-laporan"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'bukti-laporan');
