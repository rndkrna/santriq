-- Migration: create_materi_kbm_table.sql
-- Tabel Jurnal Materi Pembelajaran / Agenda KBM Guru Pengampu

CREATE TABLE IF NOT EXISTS public.materi_kbm (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  jam_ke TEXT,
  kategori TEXT NOT NULL CHECK (kategori IN ('KBM Pagi', 'KBM Siang')),
  kelas_id UUID NOT NULL REFERENCES public.kelas(id) ON DELETE CASCADE,
  mata_pelajaran TEXT NOT NULL,
  judul_materi TEXT NOT NULL,
  ringkasan_materi TEXT NOT NULL,
  tugas_santri TEXT,
  status_pembelajaran TEXT DEFAULT 'Selesai' CHECK (status_pembelajaran IN ('Selesai', 'Berlanjut')),
  file_url TEXT,
  guru_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexing
CREATE INDEX IF NOT EXISTS idx_materi_kbm_kelas_id ON public.materi_kbm(kelas_id);
CREATE INDEX IF NOT EXISTS idx_materi_kbm_tanggal ON public.materi_kbm(tanggal);
CREATE INDEX IF NOT EXISTS idx_materi_kbm_guru_id ON public.materi_kbm(guru_id);

-- Enable RLS
ALTER TABLE public.materi_kbm ENABLE ROW LEVEL SECURITY;

-- Policy Select
DROP POLICY IF EXISTS "Allow select for all" ON public.materi_kbm;
CREATE POLICY "Allow select for all"
ON public.materi_kbm FOR SELECT
TO authenticated, anon
USING (true);

-- Policy Insert
DROP POLICY IF EXISTS "Allow insert for all" ON public.materi_kbm;
CREATE POLICY "Allow insert for all"
ON public.materi_kbm FOR INSERT
TO authenticated, anon
WITH CHECK (true);

-- Policy Update
DROP POLICY IF EXISTS "Allow update for all" ON public.materi_kbm;
CREATE POLICY "Allow update for all"
ON public.materi_kbm FOR UPDATE
TO authenticated, anon
USING (true)
WITH CHECK (true);

-- Policy Delete
DROP POLICY IF EXISTS "Allow delete for all" ON public.materi_kbm;
CREATE POLICY "Allow delete for all"
ON public.materi_kbm FOR DELETE
TO authenticated, anon
USING (true);

