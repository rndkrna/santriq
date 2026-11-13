import { supabase } from './supabaseClient';
import { PelanggaranSantri, TingkatPelanggaran, StatusPelanggaran } from '../types/database.types';

const STORAGE_KEY = 'santriq_pelanggaran_storage';

// Inisialisasi fallback data awal jika Supabase table belum dimigrasi
function getStoredFallback(): PelanggaranSantri[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Failed to read pelanggaran from localStorage:', e);
  }
  return [];
}

function saveStoredFallback(items: PelanggaranSantri[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.warn('Failed to save pelanggaran to localStorage:', e);
  }
}

export const pelanggaranService = {
  /**
   * Mengambil daftar pelanggaran santri dengan opsi filter
   */
  async getPelanggaranList(filter?: {
    santriId?: string;
    role?: string;
    currentUserId?: string;
    tingkat?: string;
    status?: string;
    search?: string;
  }): Promise<PelanggaranSantri[]> {
    try {
      let query = supabase
        .from('pelanggaran')
        .select(`
          *,
          santri:santri_id(id, nama, asrama, kelas:kelas_id(id, nama, wali_kelas_id)),
          pencatat:dicatat_oleh(id, name)
        `)
        .order('tanggal', { ascending: false })
        .order('created_at', { ascending: false });

      if (filter?.santriId) {
        query = query.eq('santri_id', filter.santriId);
      }
      if (filter?.tingkat && filter.tingkat !== 'Semua') {
        query = query.eq('tingkat', filter.tingkat);
      }
      if (filter?.status && filter.status !== 'Semua') {
        query = query.eq('status', filter.status);
      }

      const { data, error } = await query;

      if (error) {
        // Fallback jika tabel belum ada di schema cache
        console.warn('Supabase pelanggaran fetch warning, using local fallback:', error.message);
        return this.filterFallbackList(getStoredFallback(), filter);
      }

      let list = (data as any[]) || [];

      // Filter untuk Wali Kelas (hanya melihat santri di kelas binaannya)
      if (filter?.role === 'wali_kelas' && filter.currentUserId) {
        list = list.filter(
          (p) => p.santri?.kelas && p.santri.kelas.wali_kelas_id === filter.currentUserId
        );
      }

      // Filter search
      if (filter?.search && filter.search.trim()) {
        const q = filter.search.toLowerCase();
        list = list.filter(
          (p) =>
            (p.santri?.nama || '').toLowerCase().includes(q) ||
            (p.judul_pelanggaran || '').toLowerCase().includes(q) ||
            (p.kategori || '').toLowerCase().includes(q) ||
            (p.hukuman || '').toLowerCase().includes(q)
        );
      }

      return list as PelanggaranSantri[];
    } catch (err: any) {
      console.warn('Falling back to local storage for pelanggaran list:', err);
      return this.filterFallbackList(getStoredFallback(), filter);
    }
  },

  filterFallbackList(
    items: PelanggaranSantri[],
    filter?: {
      santriId?: string;
      role?: string;
      currentUserId?: string;
      tingkat?: string;
      status?: string;
      search?: string;
    }
  ): PelanggaranSantri[] {
    let result = [...items];

    if (filter?.santriId) {
      result = result.filter((p) => p.santri_id === filter.santriId);
    }
    if (filter?.tingkat && filter.tingkat !== 'Semua') {
      result = result.filter((p) => p.tingkat === filter.tingkat);
    }
    if (filter?.status && filter.status !== 'Semua') {
      result = result.filter((p) => p.status === filter.status);
    }
    if (filter?.role === 'wali_kelas' && filter.currentUserId) {
      result = result.filter(
        (p) => p.santri?.kelas && p.santri.kelas.wali_kelas_id === filter.currentUserId
      );
    }
    if (filter?.search && filter.search.trim()) {
      const q = filter.search.toLowerCase();
      result = result.filter(
        (p) =>
          (p.santri?.nama || '').toLowerCase().includes(q) ||
          (p.judul_pelanggaran || '').toLowerCase().includes(q) ||
          (p.kategori || '').toLowerCase().includes(q)
      );
    }

    return result.sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
  },

  /**
   * Input pelanggaran baru oleh Wali Kelas / Admin
   */
  async createPelanggaran(params: {
    santriId: string;
    tanggal: string;
    judul_pelanggaran: string;
    kategori?: string;
    tingkat: TingkatPelanggaran;
    poin: number;
    hukuman?: string;
    keterangan?: string;
    status?: StatusPelanggaran;
    dicatatOleh?: string;
    santriData?: { id: string; nama: string; asrama?: string | null; kelas?: any };
    pencatatName?: string;
  }): Promise<void> {
    const payload = {
      santri_id: params.santriId,
      tanggal: params.tanggal,
      judul_pelanggaran: params.judul_pelanggaran,
      kategori: params.kategori || 'Kedisiplinan',
      tingkat: params.tingkat,
      poin: params.poin,
      hukuman: params.hukuman || null,
      keterangan: params.keterangan || null,
      status: params.status || 'Dalam Pembinaan',
      dicatat_oleh: params.dicatatOleh || null,
    };

    try {
      const { error } = await supabase.from('pelanggaran').insert(payload);
      if (error) throw error;
    } catch (err: any) {
      console.warn('Insert to Supabase failed, saving to local fallback:', err.message);
      const fallbackList = getStoredFallback();
      const newItem: PelanggaranSantri = {
        id: 'local-' + Date.now(),
        ...payload,
        created_at: new Date().toISOString(),
        santri: params.santriData || null,
        pencatat: params.pencatatName ? { id: params.dicatatOleh || '', name: params.pencatatName } : null,
      };
      fallbackList.unshift(newItem);
      saveStoredFallback(fallbackList);
    }

    // Buat notifikasi otomatis ke wali santri jika tersedia
    try {
      await supabase.from('notifikasi').insert({
        role_target: 'wali_santri',
        judul: `⚠️ Catatan Kedisiplinan: ${params.santriData?.nama || 'Santri'}`,
        pesan: `Tercatat pelanggaran "${params.judul_pelanggaran}" (${params.tingkat}). Pembinaan: ${params.hukuman || 'Dalam pembinaan wali kelas'}.`,
        is_read: false,
      });
    } catch (e) {
      // notifikasi optional
    }
  },

  /**
   * Update status pembinaan pelanggaran (Dalam Pembinaan / Selesai)
   */
  async updateStatusPelanggaran(
    id: string,
    status: StatusPelanggaran,
    hukuman?: string
  ): Promise<void> {
    const updatePayload: any = { status };
    if (hukuman !== undefined) {
      updatePayload.hukuman = hukuman;
    }

    try {
      const { error } = await supabase
        .from('pelanggaran')
        .update(updatePayload)
        .eq('id', id);

      if (error) throw error;
    } catch (err: any) {
      console.warn('Update to Supabase failed, updating local fallback:', err.message);
      const list = getStoredFallback();
      const idx = list.findIndex((p) => p.id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...updatePayload };
        saveStoredFallback(list);
      }
    }
  },

  /**
   * Hapus catatan pelanggaran
   */
  async deletePelanggaran(id: string): Promise<void> {
    try {
      const { error } = await supabase.from('pelanggaran').delete().eq('id', id);
      if (error) throw error;
    } catch (err: any) {
      console.warn('Delete from Supabase failed, deleting from local fallback:', err.message);
      let list = getStoredFallback();
      list = list.filter((p) => p.id !== id);
      saveStoredFallback(list);
    }
  },
};

