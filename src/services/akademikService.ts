import { supabase } from './supabaseClient';
import { NilaiAkademik } from '../types/database.types';

export const akademikService = {
  async getNilaiList(filter?: {
    santriId?: string;
    kategori?: 'KBM Pagi' | 'KBM Siang';
    mataPelajaran?: string;
  }): Promise<NilaiAkademik[]> {
    let query = supabase
      .from('nilai_akademik')
      .select('*, santri:santri_id(id, nama, asrama, kelas:kelas_id(id, nama)), penilai:penilai_id(id, name)')
      .order('created_at', { ascending: false });

    if (filter?.santriId) {
      query = query.eq('santri_id', filter.santriId);
    }
    if (filter?.kategori) {
      query = query.eq('kategori', filter.kategori);
    }
    if (filter?.mataPelajaran) {
      query = query.eq('mata_pelajaran', filter.mataPelajaran);
    }

    const { data, error } = await query;
    if (error) {
      console.warn('Gagal memuat nilai_akademik (mungkin tabel belum dibuat):', error.message);
      return [];
    }

    return (data as any[]) || [];
  },

  async createNilai(params: {
    santriId: string;
    kategori: 'KBM Pagi' | 'KBM Siang';
    mataPelajaran: string;
    nilai: number;
    predikat?: string;
    materi?: string;
    catatan?: string;
    penilaiId?: string;
  }): Promise<void> {
    const { error } = await supabase.from('nilai_akademik').insert({
      santri_id: params.santriId,
      kategori: params.kategori,
      mata_pelajaran: params.mataPelajaran,
      nilai: params.nilai,
      predikat: params.predikat || null,
      materi: params.materi || null,
      catatan: params.catatan || null,
      penilai_id: params.penilaiId || null,
    });

    if (error) throw new Error(error.message);
  },

  async deleteNilai(id: string): Promise<void> {
    const { error } = await supabase.from('nilai_akademik').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

