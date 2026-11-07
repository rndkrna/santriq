-- ============================================================
-- Migration: Dukungan Absensi Per Mata Pelajaran - SantriQ
-- Jalankan di SQL Editor Supabase:
-- https://supabase.com/dashboard → SQL Editor
-- ============================================================

-- 1. Tambah kolom mata_pelajaran pada tabel absensi
ALTER TABLE public.absensi
  ADD COLUMN IF NOT EXISTS mata_pelajaran VARCHAR(100) DEFAULT 'Umum';

-- 2. Hapus unique constraint lama yang hanya mengunci 1 absensi per santri per hari
-- Ini agar santri dapat diabsen pada mata pelajaran yang berbeda di hari yang sama
ALTER TABLE public.absensi 
  DROP CONSTRAINT IF EXISTS absensi_santri_id_tanggal_key;

-- 3. Buat unique constraint baru: kombinasi (santri_id, tanggal, mata_pelajaran)
-- Dengan ini, absensi Matematika dan absensi Fiqih di hari yang sama tidak saling menimpa
ALTER TABLE public.absensi 
  DROP CONSTRAINT IF EXISTS absensi_santri_tanggal_mapel_unique;

ALTER TABLE public.absensi 
  ADD CONSTRAINT absensi_santri_tanggal_mapel_unique 
  UNIQUE (santri_id, tanggal, mata_pelajaran);

-- 4. Buat indeks untuk mempercepat filter pencarian
CREATE INDEX IF NOT EXISTS idx_absensi_mapel ON public.absensi(mata_pelajaran);

-- 5. Cek struktur tabel
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'absensi'
ORDER BY ordinal_position;

