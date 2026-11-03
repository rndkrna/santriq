
- Fungsi Pemusnah Masal Akun (Menghapus dari Profil dan Auth Supabase)
CREATE OR REPLACE FUNCTION delete_user_account(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- 1. Hapus dari tabel profil publik (Memicu Cascade Delete)
  DELETE FROM public.users WHERE id = target_user_id;
  
  -- 2. Hapus dari brankas rahasia login Supabase (Agar tidak bisa login lagi)
  DELETE FROM auth.users WHERE id = target_user_id;
END;
$$;
