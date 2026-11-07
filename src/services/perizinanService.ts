import { supabase } from './supabaseClient';
import { Perizinan } from '../types/database.types';

export const perizinanService = {
  async getPerizinanList(filter?: {
    santriId?: string;
    status?: string;
    kategori?: string;
    role?: string;
    currentUserId?: string;
  }): Promise<Perizinan[]> {
    let query = supabase
      .from('perizinan')
      .select('*, santri:santri_id(id, nama, asrama, kelas:kelas_id(id, nama, wali_kelas_id))')
      .order('created_at', { ascending: false });

    if (filter?.santriId) {
      query = query.eq('santri_id', filter.santriId);
    }
    if (filter?.status && filter.status !== 'Semua') {
      query = query.eq('status', filter.status);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    let list = (data as any[]) || [];

    // Parse kategori if stored in alasan with format "[Kategori: ...]" or "[...]"
    list = list.map((item) => {
      let kat = item.kategori;
      let cleanAlasan = item.alasan || '';

      if (!kat && cleanAlasan.startsWith('[')) {
        const match = cleanAlasan.match(/^\[(?:Kategori:\s*)?(.*?)\]\s*(.*)/s);
        if (match) {
          kat = match[1];
          cleanAlasan = match[2];
        }
      }

      return {
        ...item,
        kategori: kat || 'Izin Pulang',
        alasan: cleanAlasan,
      };
    });

    if (filter?.kategori && filter.kategori !== 'Semua') {
      list = list.filter((p) => p.kategori === filter.kategori);
    }

    // If wali_kelas, only see their class's santri
    if (filter?.role === 'wali_kelas' && filter.currentUserId) {
      list = list.filter(
        (p) => p.santri?.kelas && p.santri.kelas.wali_kelas_id === filter.currentUserId
      );
    }

    return list as Perizinan[];
  },

  async createPerizinan(params: {
    santriId: string;
    kategori?: string;
    tanggalMulai: string;
    tanggalSelesai: string;
    alasan: string;
  }): Promise<void> {
    const chosenKategori = params.kategori || 'Izin Pulang';

    // Try direct insert with column `kategori`
    const { error } = await supabase.from('perizinan').insert({
      santri_id: params.santriId,
      kategori: chosenKategori,
      tanggal_mulai: params.tanggalMulai,
      tanggal_selesai: params.tanggalSelesai,
      alasan: params.alasan,
      status: 'Menunggu',
    });

    if (error) {
      // Fallback if column `kategori` does not exist yet in Supabase schema
      if (
        error.message?.includes('kategori') ||
        error.message?.includes('schema cache')
      ) {
        const { error: fallbackError } = await supabase.from('perizinan').insert({
          santri_id: params.santriId,
          tanggal_mulai: params.tanggalMulai,
          tanggal_selesai: params.tanggalSelesai,
          alasan: `[Kategori: ${chosenKategori}] ${params.alasan}`,
          status: 'Menunggu',
        });
        if (fallbackError) throw new Error(fallbackError.message);
        return;
      }
      throw new Error(error.message);
    }
  },

  async updateStatusPerizinan(
    id: string,
    status: 'Disetujui' | 'Ditolak',
    alasanTolak?: string
  ): Promise<void> {
    const { error } = await supabase
      .from('perizinan')
      .update({
        status,
        alasan_tolak: status === 'Ditolak' ? alasanTolak || null : null,
      })
      .eq('id', id);

    if (error) throw new Error(error.message);
  },
};

