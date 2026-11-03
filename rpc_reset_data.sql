-- Fungsi untuk mereset seluruh data aplikasi kecuali akun admin
CREATE OR REPLACE FUNCTION reset_aplikasi_data()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- 1. Hapus data transaksi dan relasi turunan terlebih dahulu
  DELETE FROM public.tagihan_spp;
  DELETE FROM public.kesehatan_santri;
  DELETE FROM public.perizinan;
  DELETE FROM public.tahfidz_evaluasi;
  DELETE FROM public.transaksi_keuangan;
  DELETE FROM public.santri;
  DELETE FROM public.kelas;
  DELETE FROM public.kalender_kegiatan;
  DELETE FROM public.pengumuman;

  -- 2. Hapus data login dari auth.users yang bukan super_admin/admin
  DELETE FROM auth.users 
  WHERE id IN (
    SELECT id FROM public.users 
    WHERE role NOT IN ('admin', 'super_admin')
  );

  -- 3. Hapus profil publik dari public.users yang bukan super_admin/admin
  DELETE FROM public.users 
  WHERE role NOT IN ('admin', 'super_admin');
END;
$$;
