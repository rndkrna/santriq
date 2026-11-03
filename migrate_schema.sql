-- Membuat tabel users
CREATE TABLE public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  name text NOT NULL,
  role text NOT NULL,
  phone text,
  created_at timestamp with time zone DEFAULT now()
);

-- Membuat tabel kelas
CREATE TABLE public.kelas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama text NOT NULL,
  wali_kelas_id uuid REFERENCES public.users(id),
  created_at timestamp with time zone DEFAULT now()
);

-- Membuat tabel santri
CREATE TABLE public.santri (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama text NOT NULL,
  kelas_id uuid REFERENCES public.kelas(id),
  wali_santri_id uuid REFERENCES public.users(id),
  asrama text,
  jajan_limit numeric DEFAULT 0,
  saldo_jajan numeric DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- Membuat tabel transaksi_keuangan
CREATE TABLE public.transaksi_keuangan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  santri_id uuid REFERENCES public.santri(id),
  jenis text NOT NULL,
  nominal numeric NOT NULL,
  keterangan text,
  bukti_foto_path text,
  admin_id uuid REFERENCES public.users(id),
  created_at timestamp with time zone DEFAULT now()
);

-- Membuat tabel tahfidz_evaluasi
CREATE TABLE public.tahfidz_evaluasi (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  santri_id uuid REFERENCES public.santri(id),
  surah text NOT NULL,
  ayat text NOT NULL,
  nilai text NOT NULL,
  penilai_id uuid REFERENCES public.users(id),
  created_at timestamp with time zone DEFAULT now()
);

-- Membuat tabel pengumuman
CREATE TABLE public.pengumuman (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  judul text NOT NULL,
  isi text NOT NULL,
  kategori text NOT NULL,
  target_role text,
  pembuat_id uuid REFERENCES public.users(id),
  created_at timestamp with time zone DEFAULT now()
);

-- Membuat tabel kalender_kegiatan
CREATE TABLE public.kalender_kegiatan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  judul text NOT NULL,
  tanggal date NOT NULL,
  deskripsi text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- Membuat tabel perizinan
CREATE TABLE public.perizinan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  santri_id uuid REFERENCES public.santri(id),
  tanggal_mulai date NOT NULL,
  tanggal_selesai date NOT NULL,
  alasan text NOT NULL,
  status text DEFAULT 'Menunggu'::text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
  alasan_tolak text
);

-- Membuat tabel kesehatan_santri
CREATE TABLE public.kesehatan_santri (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  santri_id uuid REFERENCES public.santri(id),
  tanggal date NOT NULL,
  keluhan text NOT NULL,
  tindakan text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
  status text DEFAULT 'Dipantau'::text
);

-- Membuat tabel tagihan_spp
CREATE TABLE public.tagihan_spp (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  santri_id uuid REFERENCES public.santri(id),
  bulan text NOT NULL,
  nominal bigint NOT NULL DEFAULT 500000,
  status text NOT NULL DEFAULT 'belum_bayar'::text,
  bukti_bayar_url text,
  validated_by uuid REFERENCES public.users(id),
  catatan_admin text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Memasukkan data pengguna default
INSERT INTO public.users (id, email, name, role, phone, created_at) VALUES
('11111111-1111-1111-1111-111111111111', 'admin@santriq.com', 'Super', 'super_admin', '123456', '2026-05-27 02:44:15.266159+00'),
('45e28d66-8a0e-4d85-86fb-3d6156528704', 'walikelas@santriq.com', 'Imron', 'wali_kelas', '123456', '2026-06-09 14:24:02.279219+00'),
('18d98ca7-bc9c-46bf-a4f2-2fb24b4a1d9a', 'walisantri@santriq.com', 'Fauzan', 'wali_santri', '123456', '2026-06-09 14:43:58.120888+00');
