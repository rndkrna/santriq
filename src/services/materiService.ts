import { supabase } from './supabaseClient';
import { MateriKBM } from '../types/database.types';

const STORAGE_KEY = 'santriq_materi_kbm_storage';

function getStoredFallback(): MateriKBM[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Failed to read materi_kbm from localStorage:', e);
  }
  return [];
}

function saveStoredFallback(items: MateriKBM[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.warn('Failed to save materi_kbm to localStorage:', e);
  }
}

export const materiService = {
  /**
   * Mengambil daftar jurnal materi pembelajaran KBM
   */
  async getMateriList(filter?: {
    kelasId?: string;
    kategori?: string;
    mataPelajaran?: string;
    guruId?: string;
    search?: string;
    bulan?: string; // YYYY-MM
  }): Promise<MateriKBM[]> {
    try {
      let query = supabase
        .from('materi_kbm')
        .select(`
          *,
          kelas:kelas_id(id, nama, wali_kelas_id),
          guru:guru_id(id, name)
        `)
        .order('tanggal', { ascending: false })
        .order('created_at', { ascending: false });

      if (filter?.kelasId && filter.kelasId !== 'Semua') {
        query = query.eq('kelas_id', filter.kelasId);
      }
      if (filter?.kategori && filter.kategori !== 'Semua') {
        query = query.eq('kategori', filter.kategori);
      }
      if (filter?.mataPelajaran && filter.mataPelajaran !== 'Semua') {
        query = query.eq('mata_pelajaran', filter.mataPelajaran);
      }
      if (filter?.guruId) {
        query = query.eq('guru_id', filter.guruId);
      }
      if (filter?.bulan) {
        const start = `${filter.bulan}-01`;
        const end = `${filter.bulan}-31`;
        query = query.gte('tanggal', start).lte('tanggal', end);
      }

      const { data, error } = await query;

      if (error) {
        console.warn('Supabase materi_kbm warning, using local fallback:', error.message);
        return this.filterFallbackList(getStoredFallback(), filter);
      }

      let list = (data as any[]) || [];

      // Filter search
      if (filter?.search && filter.search.trim()) {
        const q = filter.search.toLowerCase();
        list = list.filter(
          (m) =>
            (m.judul_materi || '').toLowerCase().includes(q) ||
            (m.mata_pelajaran || '').toLowerCase().includes(q) ||
            (m.ringkasan_materi || '').toLowerCase().includes(q) ||
            (m.kelas?.nama || '').toLowerCase().includes(q) ||
            (m.guru?.name || '').toLowerCase().includes(q)
        );
      }

      return list as MateriKBM[];
    } catch (err: any) {
      console.warn('Falling back to local storage for materi_kbm list:', err);
      return this.filterFallbackList(getStoredFallback(), filter);
    }
  },

  filterFallbackList(
    items: MateriKBM[],
    filter?: {
      kelasId?: string;
      kategori?: string;
      mataPelajaran?: string;
      guruId?: string;
      search?: string;
      bulan?: string;
    }
  ): MateriKBM[] {
    let result = [...items];

    if (filter?.kelasId && filter.kelasId !== 'Semua') {
      result = result.filter((m) => m.kelas_id === filter.kelasId);
    }
    if (filter?.kategori && filter.kategori !== 'Semua') {
      result = result.filter((m) => m.kategori === filter.kategori);
    }
    if (filter?.mataPelajaran && filter.mataPelajaran !== 'Semua') {
      result = result.filter((m) => m.mata_pelajaran === filter.mataPelajaran);
    }
    if (filter?.guruId) {
      result = result.filter((m) => m.guru_id === filter.guruId);
    }
    if (filter?.bulan) {
      result = result.filter((m) => (m.tanggal || '').startsWith(filter.bulan!));
    }
    if (filter?.search && filter.search.trim()) {
      const q = filter.search.toLowerCase();
      result = result.filter(
        (m) =>
          (m.judul_materi || '').toLowerCase().includes(q) ||
          (m.mata_pelajaran || '').toLowerCase().includes(q) ||
          (m.ringkasan_materi || '').toLowerCase().includes(q) ||
          (m.kelas?.nama || '').toLowerCase().includes(q)
      );
    }

    return result.sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
  },

  /**
   * Menambahkan jurnal materi KBM baru
   */
  async createMateri(params: {
    tanggal: string;
    jam_ke?: string;
    kategori: 'KBM Pagi' | 'KBM Siang';
    kelas_id: string;
    mata_pelajaran: string;
    judul_materi: string;
    ringkasan_materi: string;
    tugas_santri?: string;
    status_pembelajaran?: 'Selesai' | 'Berlanjut';
    file_url?: string;
    guru_id?: string;
    kelasData?: { id: string; nama: string; wali_kelas_id?: string | null };
    guruName?: string;
  }): Promise<void> {
    const payload = {
      tanggal: params.tanggal,
      jam_ke: params.jam_ke || null,
      kategori: params.kategori,
      kelas_id: params.kelas_id,
      mata_pelajaran: params.mata_pelajaran,
      judul_materi: params.judul_materi,
      ringkasan_materi: params.ringkasan_materi,
      tugas_santri: params.tugas_santri || null,
      status_pembelajaran: params.status_pembelajaran || 'Selesai',
      file_url: params.file_url || null,
      guru_id: params.guru_id || null,
    };

    try {
      const { error } = await supabase.from('materi_kbm').insert(payload);
      if (error) throw error;
    } catch (err: any) {
      console.warn('Insert materi_kbm failed on Supabase, saving to local fallback:', err.message);
      const fallbackList = getStoredFallback();
      const newItem: MateriKBM = {
        id: 'local-materi-' + Date.now(),
        ...payload,
        created_at: new Date().toISOString(),
        kelas: params.kelasData || null,
        guru: params.guruName ? { id: params.guru_id || '', name: params.guruName } : null,
      };
      fallbackList.unshift(newItem);
      saveStoredFallback(fallbackList);
    }
  },

  /**
   * Menghapus jurnal materi KBM
   */
  async deleteMateri(id: string): Promise<void> {
    try {
      const { error } = await supabase.from('materi_kbm').delete().eq('id', id);
      if (error) throw error;
    } catch (err: any) {
      console.warn('Delete materi_kbm failed on Supabase, deleting from local fallback:', err.message);
      let list = getStoredFallback();
      list = list.filter((m) => m.id !== id);
      saveStoredFallback(list);
    }
  },
};

