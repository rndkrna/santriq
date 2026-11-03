-- 1. Tabel Kelas (Wali Kelas dihapus -> Kelas tetap aman, Walinya jadi KOSONG)
ALTER TABLE public.kelas DROP CONSTRAINT IF EXISTS kelas_wali_kelas_id_fkey;
ALTER TABLE public.kelas ADD CONSTRAINT kelas_wali_kelas_id_fkey FOREIGN KEY (wali_kelas_id) REFERENCES public.users(id) ON DELETE SET NULL;

-- 2. Tabel Santri
-- a. Jika Kelas dihapus -> Anak santri tetap aman, tapi tidak punya kelas
ALTER TABLE public.santri DROP CONSTRAINT IF EXISTS santri_kelas_id_fkey;
ALTER TABLE public.santri ADD CONSTRAINT santri_kelas_id_fkey FOREIGN KEY (kelas_id) REFERENCES public.kelas(id) ON DELETE SET NULL;

-- b. Jika Wali Santri dihapus -> HANGUS! (Anak santri ikut terhapus)
ALTER TABLE public.santri DROP CONSTRAINT IF EXISTS santri_wali_santri_id_fkey;
ALTER TABLE public.santri ADD CONSTRAINT santri_wali_santri_id_fkey FOREIGN KEY (wali_santri_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- 3. Tabel Turunan Santri (Jika Santri Dihapus -> Seluruh datanya HANGUS)
ALTER TABLE public.transaksi_keuangan DROP CONSTRAINT IF EXISTS transaksi_keuangan_santri_id_fkey;
ALTER TABLE public.transaksi_keuangan ADD CONSTRAINT transaksi_keuangan_santri_id_fkey FOREIGN KEY (santri_id) REFERENCES public.santri(id) ON DELETE CASCADE;

ALTER TABLE public.tahfidz_evaluasi DROP CONSTRAINT IF EXISTS tahfidz_evaluasi_santri_id_fkey;
ALTER TABLE public.tahfidz_evaluasi ADD CONSTRAINT tahfidz_evaluasi_santri_id_fkey FOREIGN KEY (santri_id) REFERENCES public.santri(id) ON DELETE CASCADE;

ALTER TABLE public.perizinan DROP CONSTRAINT IF EXISTS perizinan_santri_id_fkey;
ALTER TABLE public.perizinan ADD CONSTRAINT perizinan_santri_id_fkey FOREIGN KEY (santri_id) REFERENCES public.santri(id) ON DELETE CASCADE;

ALTER TABLE public.kesehatan_santri DROP CONSTRAINT IF EXISTS kesehatan_santri_santri_id_fkey;
ALTER TABLE public.kesehatan_santri ADD CONSTRAINT kesehatan_santri_santri_id_fkey FOREIGN KEY (santri_id) REFERENCES public.santri(id) ON DELETE CASCADE;

ALTER TABLE public.tagihan_spp DROP CONSTRAINT IF EXISTS tagihan_spp_santri_id_fkey;
ALTER TABLE public.tagihan_spp ADD CONSTRAINT tagihan_spp_santri_id_fkey FOREIGN KEY (santri_id) REFERENCES public.santri(id) ON DELETE CASCADE;
