-- ============================================
-- Tabel Absensi Santri per Mata Pelajaran - SantriQ
-- Jalankan di SQL Editor Supabase
-- ============================================

CREATE TABLE IF NOT EXISTS public.absensi (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  santri_id UUID NOT NULL REFERENCES public.santri(id) ON DELETE CASCADE,
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  mata_pelajaran VARCHAR(100) DEFAULT 'Umum',
  status VARCHAR(20) NOT NULL CHECK (status IN ('Hadir', 'Sakit', 'Izin', 'Alpha')),
  keterangan TEXT,
  dicatat_oleh UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tambahkan kolom mata_pelajaran jika tabel sudah dibuat sebelumnya
ALTER TABLE public.absensi ADD COLUMN IF NOT EXISTS mata_pelajaran VARCHAR(100) DEFAULT 'Umum';

-- Indeks untuk mempercepat pencarian data
CREATE INDEX IF NOT EXISTS idx_absensi_santri_id ON public.absensi(santri_id);
CREATE INDEX IF NOT EXISTS idx_absensi_tanggal ON public.absensi(tanggal);
CREATE INDEX IF NOT EXISTS idx_absensi_mapel ON public.absensi(mata_pelajaran);

-- Izinkan akses penuh (Insert, Select, Update, Delete)
ALTER TABLE public.absensi ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all access" ON public.absensi;
CREATE POLICY "Allow all access" ON public.absensi FOR ALL TO public USING (true) WITH CHECK (true);
