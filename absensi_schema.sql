-- ============================================
-- Tabel Absensi Santri - SantriQ
-- Jalankan di SQL Editor Supabase
-- ============================================

CREATE TABLE IF NOT EXISTS public.absensi (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  santri_id UUID NOT NULL REFERENCES public.santri(id) ON DELETE CASCADE,
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  status VARCHAR(20) NOT NULL CHECK (status IN ('Hadir', 'Sakit', 'Izin', 'Alpha')),
  keterangan TEXT,
  dicatat_oleh UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(santri_id, tanggal)
);

-- Indeks untuk mempercepat pencarian data
CREATE INDEX IF NOT EXISTS idx_absensi_santri_id ON public.absensi(santri_id);
CREATE INDEX IF NOT EXISTS idx_absensi_tanggal ON public.absensi(tanggal);

-- Izinkan akses penuh (Insert, Select, Update, Delete)
ALTER TABLE public.absensi ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all access" ON public.absensi;
CREATE POLICY "Allow all access" ON public.absensi FOR ALL TO public USING (true) WITH CHECK (true);
