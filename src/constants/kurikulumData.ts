// Data Kurikulum SantriQ / Madev
// Pembagian KBM Pagi (Sekolah Umum) dan KBM Siang (Pondok / Keagamaan) per Jenjang Kelas

export interface MataPelajaran {
  id: string;
  nama: string;
  kategori: 'KBM Pagi' | 'KBM Siang';
}

export const MAPEL_SEKOLAH_UMUM: string[] = [
  'SBM',
  'TIK',
  'MTK',
  'IPA',
  'B. Inggris',
  'IPS',
  'PAI',
  'PKN',
  'B. INDO',
  'B. ARAB',
  'SBQ',
];

export const MAPEL_PONDOK_DASAR: string[] = [
  'TAJWID',
  'AKIDAH',
  'FIQIH',
  'HADITS',
  'SIRAH',
  'NAHWU',
  'SOROF',
  'TA\'BIR',
  'QIROAH',
  'MAHFUDZOT',
];

// Kelas 9 dan Kelas 10 memiliki tambahan materi TAHFIZH dalam kurikulum pondoknya
export const MAPEL_PONDOK_LANJUT: string[] = [
  ...MAPEL_PONDOK_DASAR,
  'TAHFIZH',
];

export interface TingkatKurikulum {
  tingkat: string;
  kbmPagi: string[];
  kbmSiang: string[];
}

export const DAFTAR_KURIKULUM: Record<string, TingkatKurikulum> = {
  'Kelas 10': {
    tingkat: 'Kelas 10',
    kbmPagi: MAPEL_SEKOLAH_UMUM,
    kbmSiang: MAPEL_PONDOK_LANJUT,
  },
  'Kelas 9': {
    tingkat: 'Kelas 9',
    kbmPagi: MAPEL_SEKOLAH_UMUM,
    kbmSiang: MAPEL_PONDOK_LANJUT,
  },
  'Kelas 8 A': {
    tingkat: 'Kelas 8 A',
    kbmPagi: MAPEL_SEKOLAH_UMUM,
    kbmSiang: MAPEL_PONDOK_DASAR,
  },
  'Kelas 8 B': {
    tingkat: 'Kelas 8 B',
    kbmPagi: MAPEL_SEKOLAH_UMUM,
    kbmSiang: MAPEL_PONDOK_DASAR,
  },
  'Kelas 7 A': {
    tingkat: 'Kelas 7 A',
    kbmPagi: MAPEL_SEKOLAH_UMUM,
    kbmSiang: MAPEL_PONDOK_DASAR,
  },
  'Kelas 7 B': {
    tingkat: 'Kelas 7 B',
    kbmPagi: MAPEL_SEKOLAH_UMUM,
    kbmSiang: MAPEL_PONDOK_DASAR,
  },
};

/**
 * Helper untuk mengambil daftar mata pelajaran berdasarkan nama kelas dan kategori KBM
 */
export function getMapelByKelas(namaKelas: string, kategori?: 'KBM Pagi' | 'KBM Siang'): string[] {
  // Normalisasi pencocokan nama kelas (misal: "Kelas 10 - A" -> "Kelas 10", "7A" -> "Kelas 7 A")
  const key = Object.keys(DAFTAR_KURIKULUM).find((k) =>
    namaKelas.toLowerCase().includes(k.toLowerCase()) ||
    namaKelas.toLowerCase().replace(/\s+/g, '').includes(k.toLowerCase().replace(/\s+/g, ''))
  );

  const kurikulum = key ? DAFTAR_KURIKULUM[key] : {
    tingkat: namaKelas,
    kbmPagi: MAPEL_SEKOLAH_UMUM,
    kbmSiang: MAPEL_PONDOK_DASAR,
  };

  if (kategori === 'KBM Pagi') return kurikulum.kbmPagi;
  if (kategori === 'KBM Siang') return kurikulum.kbmSiang;
  return [...kurikulum.kbmPagi, ...kurikulum.kbmSiang];
}

