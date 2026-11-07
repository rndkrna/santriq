-- ============================================
-- Skema Tabel Nilai & Capaian Akademik (KBM Pagi & KBM Siang)
-- Jalankan di SQL Editor Supabase
-- ============================================

CREATE TABLE IF NOT EXISTS public.nilai_akademik (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  santri_id UUID NOT NULL REFERENCES public.santri(id) ON DELETE CASCADE,
  kategori VARCHAR(20) NOT NULL CHECK (kategori IN ('KBM Pagi', 'KBM Siang')),
  mata_pelajaran VARCHAR(100) NOT NULL,
  nilai NUMERIC NOT NULL DEFAULT 0,
  predikat VARCHAR(20),
  materi TEXT,
  catatan TEXT,
  penilai_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indeks performa query
CREATE INDEX IF NOT EXISTS idx_nilai_akademik_santri_id ON public.nilai_akademik(santri_id);
CREATE INDEX IF NOT EXISTS idx_nilai_akademik_kategori ON public.nilai_akademik(kategori);
CREATE INDEX IF NOT EXISTS idx_nilai_akademik_mapel ON public.nilai_akademik(mata_pelajaran);

-- RLS
ALTER TABLE public.nilai_akademik ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access nilai_akademik" ON public.nilai_akademik;
CREATE POLICY "Allow all access nilai_akademik" ON public.nilai_akademik FOR ALL TO public USING (true) WITH CHECK (true);

