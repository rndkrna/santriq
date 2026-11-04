import { supabase } from './supabaseClient';
import { TahfidzEvaluasi } from '../types/database.types';

export const tahfidzService = {
  async getTahfidzList(filter?: { santriId?: string }): Promise<TahfidzEvaluasi[]> {
    let query = supabase
      .from('tahfidz_evaluasi')
      .select('*, santri:santri_id(id, nama, asrama, kelas:kelas_id(id, nama)), penilai:penilai_id(id, name)')
      .order('created_at', { ascending: false });

    if (filter?.santriId) {
      query = query.eq('santri_id', filter.santriId);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    return (data as any[]) || [];
  },

  async createTahfidzEvaluasi(params: {
    santriId: string;
    surah: string;
    ayat: string;
    nilai: string;
    penilaiId?: string;
  }): Promise<void> {
    const { error } = await supabase.from('tahfidz_evaluasi').insert({
      santri_id: params.santriId,
      surah: params.surah,
      ayat: params.ayat,
      nilai: params.nilai,
      penilai_id: params.penilaiId || null,
    });

    if (error) throw new Error(error.message);
  },

  async deleteTahfidzEvaluasi(id: string): Promise<void> {
    const { error } = await supabase.from('tahfidz_evaluasi').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

