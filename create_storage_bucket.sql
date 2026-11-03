-- =========================================================================
-- SQL SCRIPT UNTUK MEMBUAT BUCKET STORAGE "bukti_transaksi" DI SUPABASE
-- Jalankan kode ini di SQL Editor Supabase Anda untuk mengaktifkan upload foto
-- =========================================================================

-- 1. Membuat Bucket "bukti_transaksi" jika belum ada
INSERT INTO storage.buckets (id, name, public)
VALUES ('bukti_transaksi', 'bukti_transaksi', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Kebijakan (Policy) agar semua orang bisa melihat foto bukti (SELECT)
DROP POLICY IF EXISTS "Allow Public Select" ON storage.objects;
CREATE POLICY "Allow Public Select" ON storage.objects
FOR SELECT TO public USING (bucket_id = 'bukti_transaksi');

-- 3. Kebijakan (Policy) agar semua orang bisa mengunggah foto bukti (INSERT)
DROP POLICY IF EXISTS "Allow Public Insert" ON storage.objects;
CREATE POLICY "Allow Public Insert" ON storage.objects
FOR INSERT TO public WITH CHECK (bucket_id = 'bukti_transaksi');
