-- Migration: create_pelanggaran_table.sql
-- Tabel Catatan Pelanggaran & Kedisiplinan Santri

CREATE TABLE IF NOT EXISTS public.pelanggaran (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  santri_id UUID NOT NULL REFERENCES public.santri(id) ON DELETE CASCADE,
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  judul_pelanggaran TEXT NOT NULL,
  kategori TEXT DEFAULT 'Kedisiplinan',
  tingkat TEXT NOT NULL CHECK (tingkat IN ('Ringan', 'Sedang', 'Berat')),
  poin INTEGER NOT NULL DEFAULT 5,
  hukuman TEXT,
  keterangan TEXT,
  status TEXT NOT NULL DEFAULT 'Dalam Pembinaan' CHECK (status IN ('Dalam Pembinaan', 'Selesai')),
  dicatat_oleh UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk performa query
CREATE INDEX IF NOT EXISTS idx_pelanggaran_santri_id ON public.pelanggaran(santri_id);
CREATE INDEX IF NOT EXISTS idx_pelanggaran_tanggal ON public.pelanggaran(tanggal);
CREATE INDEX IF NOT EXISTS idx_pelanggaran_status ON public.pelanggaran(status);

-- Enable RLS
ALTER TABLE public.pelanggaran ENABLE ROW LEVEL SECURITY;

-- Policy Select
DROP POLICY IF EXISTS "Allow select for all" ON public.pelanggaran;
CREATE POLICY "Allow select for all"
ON public.pelanggaran FOR SELECT
TO authenticated, anon
USING (true);

-- Policy Insert
DROP POLICY IF EXISTS "Allow insert for all" ON public.pelanggaran;
CREATE POLICY "Allow insert for all"
ON public.pelanggaran FOR INSERT
TO authenticated, anon
WITH CHECK (true);

-- Policy Update
DROP POLICY IF EXISTS "Allow update for all" ON public.pelanggaran;
CREATE POLICY "Allow update for all"
ON public.pelanggaran FOR UPDATE
TO authenticated, anon
USING (true)
WITH CHECK (true);

-- Policy Delete
DROP POLICY IF EXISTS "Allow delete for all" ON public.pelanggaran;
CREATE POLICY "Allow delete for all"
ON public.pelanggaran FOR DELETE
TO authenticated, anon
USING (true);

