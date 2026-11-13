saya-- ============================================================
-- Migration: Tambah kolom kategori di tabel perizinan
-- Jalankan di Supabase SQL Editor:
-- https://supabase.com/dashboard → SQL Editor
-- ============================================================

-- 1. Tambah kolom kategori dengan nilai default 'Izin Pulang'
ALTER TABLE public.perizinan
  ADD COLUMN IF NOT EXISTS kategori VARCHAR(50) DEFAULT 'Izin Pulang';

-- 2. Update data lama jika formatnya pernah disimpan di dalam alasan
UPDATE public.perizinan
SET kategori = 'Izin Pulang'
WHERE kategori IS NULL;

-- 3. Verifikasi struktur kolom
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'perizinan'
ORDER BY ordinal_position;

