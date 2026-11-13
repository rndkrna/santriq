export type UserRole = 'super_admin' | 'admin' | 'wali_kelas' | 'wali_santri' | 'guru';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string | null; // password stored here in custom auth
  created_at?: string;
}

export interface Kelas {
  id: string;
  nama: string;
  wali_kelas_id?: string | null;
  created_at?: string;
  wali_kelas?: {
    id: string;
    name: string;
  } | null;
}

export interface Asrama {
  id: string;
  nama: string;
  created_at?: string;
}

export interface Santri {
  id: string;
  nama: string;
  kelas_id?: string | null;
  wali_santri_id?: string | null;
  asrama?: string | null;
  jajan_limit: number;
  saldo_jajan: number;
  is_active: boolean;
  created_at?: string;
  kelas?: {
    id?: string;
    nama?: string;
    wali_kelas_id?: string | null;
  } | null;
  wali_santri?: {
    id?: string;
    name?: string;
    email?: string;
    phone?: string | null;
  } | null;
}

export interface TransaksiKeuangan {
  id: string;
  santri_id: string;
  jenis: 'Pemasukan' | 'Pengeluaran';
  nominal: number;
  keterangan?: string | null;
  bukti_foto_path?: string | null;
  admin_id?: string | null;
  created_at: string;
  santri?: {
    id: string;
    nama: string;
    asrama?: string | null;
    kelas?: {
      id?: string;
      nama?: string;
    } | null;
  } | null;
  admin?: {
    id: string;
    name: string;
  } | null;
}

export interface TahfidzEvaluasi {
  id: string;
  santri_id: string;
  surah: string;
  ayat: string;
  nilai: string; // Mumtaz, Jayyid Jiddan, Jayyid, Maqbul
  penilai_id?: string | null;
  created_at: string;
  santri?: {
    id: string;
    nama: string;
    asrama?: string | null;
    kelas?: {
      id?: string;
      nama?: string;
    } | null;
  } | null;
  penilai?: {
    id: string;
    name: string;
  } | null;
}

export interface NilaiAkademik {
  id: string;
  santri_id: string;
  kategori: 'KBM Pagi' | 'KBM Siang';
  mata_pelajaran: string;
  nilai: number;
  predikat?: string | null;
  materi?: string | null;
  catatan?: string | null;
  penilai_id?: string | null;
  created_at: string;
  santri?: {
    id: string;
    nama: string;
    asrama?: string | null;
    kelas?: {
      id?: string;
      nama?: string;
    } | null;
  } | null;
  penilai?: {
    id: string;
    name: string;
  } | null;
}

export interface Pengumuman {
  id: string;
  judul: string;
  isi: string;
  kategori: string;
  target_role?: string | null;
  file_url?: string | null;
  file_type?: 'image' | 'pdf' | null;
  file_name?: string | null;
  pembuat_id?: string | null;
  created_at: string;
  pembuat?: {
    id: string;
    name: string;
  } | null;
}

export interface KalenderKegiatan {
  id: string;
  judul: string;
  tanggal: string; // YYYY-MM-DD
  deskripsi?: string | null; // format: lokasi||waktu||kategori
  created_at?: string;
}

export interface Perizinan {
  id: string;
  santri_id: string;
  kategori?: string | null;
  tanggal_mulai: string;
  tanggal_selesai: string;
  alasan: string;
  status: 'Menunggu' | 'Disetujui' | 'Ditolak';
  alasan_tolak?: string | null;
  created_at: string;
  santri?: {
    id: string;
    nama: string;
    asrama?: string | null;
    kelas?: {
      id?: string;
      nama?: string;
      wali_kelas_id?: string | null;
    } | null;
  } | null;
}

export interface KesehatanSantri {
  id: string;
  santri_id: string;
  tanggal: string;
  keluhan: string;
  tindakan?: string | null;
  status: 'Dipantau' | 'Sembuh';
  created_at: string;
  santri?: {
    id: string;
    nama: string;
    asrama?: string | null;
    kelas?: {
      id?: string;
      nama?: string;
      wali_kelas_id?: string | null;
    } | null;
  } | null;
}

export interface TagihanSPP {
  id: string;
  santri_id: string;
  bulan: string;
  nominal: number;
  status: 'belum_bayar' | 'menunggu_konfirmasi' | 'lunas';
  bukti_bayar_url?: string | null;
  validated_by?: string | null;
  catatan_admin?: string | null;
  created_at?: string;
  updated_at?: string;
  santri?: {
    id: string;
    nama: string;
    asrama?: string | null;
    kelas?: {
      id?: string;
      nama: string;
    } | null;
  } | null;
}

export interface Notifikasi {
  id: string;
  user_id?: string | null;
  role_target?: string | null;
  judul: string;
  pesan: string;
  is_read: boolean;
  created_at: string;
}

export interface Absensi {
  id: string;
  santri_id: string;
  tanggal: string;
  mata_pelajaran?: string | null;
  status: 'Hadir' | 'Sakit' | 'Izin' | 'Alpha';
  keterangan?: string | null;
  dicatat_oleh?: string | null;
  created_at?: string;
  santri?: {
    id: string;
    nama: string;
    asrama?: string | null;
    kelas?: { id?: string; nama?: string } | null;
  } | null;
  pencatat?: {
    id: string;
    name: string;
  } | null;
}

export interface XenditLog {
  id: string;
  external_id?: string | null;
  status: string;
  amount?: number | null;
  payment_method?: string | null;
  payload?: any;
  created_at?: string;
}

export type TingkatPelanggaran = 'Ringan' | 'Sedang' | 'Berat';
export type StatusPelanggaran = 'Dalam Pembinaan' | 'Selesai';

export interface PelanggaranSantri {
  id: string;
  santri_id: string;
  tanggal: string; // YYYY-MM-DD
  judul_pelanggaran: string;
  kategori?: string | null;
  tingkat: TingkatPelanggaran;
  poin: number;
  hukuman?: string | null;
  keterangan?: string | null;
  status: StatusPelanggaran;
  dicatat_oleh?: string | null;
  created_at?: string;
  santri?: {
    id: string;
    nama: string;
    asrama?: string | null;
    kelas?: {
      id?: string;
      nama?: string;
      wali_kelas_id?: string | null;
    } | null;
  } | null;
  pencatat?: {
    id: string;
    name: string;
  } | null;
}

export interface MateriKBM {
  id: string;
  tanggal: string; // YYYY-MM-DD
  jam_ke?: string | null; // Contoh: "Jam 1-2 (07:30 - 09:00)"
  kategori: 'KBM Pagi' | 'KBM Siang';
  kelas_id: string;
  mata_pelajaran: string;
  judul_materi: string; // Judul Bab / Topik Pembahasan
  ringkasan_materi: string; // Uraian pokok bahasan
  tugas_santri?: string | null; // Latihan / Tugas / PR
  status_pembelajaran?: 'Selesai' | 'Berlanjut';
  file_url?: string | null; // Link modul / file PDF materi
  guru_id?: string | null;
  created_at?: string;
  kelas?: {
    id: string;
    nama: string;
    wali_kelas_id?: string | null;
  } | null;
  guru?: {
    id: string;
    name: string;
  } | null;
}

