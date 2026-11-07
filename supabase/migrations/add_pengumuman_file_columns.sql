-- ============================================================
-- Migration: Tambah kolom lampiran di tabel pengumuman
-- Jalankan di Supabase SQL Editor:
-- https://supabase.com/dashboard → SQL Editor
-- ============================================================

-- 1. Tambah kolom file_url, file_type, file_name
ALTER TABLE public.pengumuman
  ADD COLUMN IF NOT EXISTS file_url   TEXT,
  ADD COLUMN IF NOT EXISTS file_type  VARCHAR(10),
  ADD COLUMN IF NOT EXISTS file_name  TEXT;

-- 2. (Opsional) Pastikan bucket 'bukti_transaksi' sudah PUBLIC
-- Jika belum ada bucket khusus pengumuman, file akan diupload ke bucket ini.
-- Jalankan di Storage → Bucket Settings → set Public = true
-- Atau buat bucket baru lewat Storage UI:
--   Bucket name: pengumuman_files
--   Public: true

-- 3. Verifikasi
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'pengumuman'
ORDER BY ordinal_position;

