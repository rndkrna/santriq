import { supabase } from './supabaseClient';
import { KesehatanSantri } from '../types/database.types';

export const kesehatanService = {
  async getKesehatanList(filter?: {
    santriId?: string;
    status?: string;
    role?: string;
    currentUserId?: string;
  }): Promise<KesehatanSantri[]> {
    let query = supabase
      .from('kesehatan_santri')
      .select('*, santri:santri_id(id, nama, asrama, kelas:kelas_id(nama, wali_kelas_id))')
      .order('tanggal', { ascending: false });

    if (filter?.santriId) {
      query = query.eq('santri_id', filter.santriId);
    }
    if (filter?.status && filter.status !== 'Semua') {
      query = query.eq('status', filter.status);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    let list = (data as any[]) || [];

    if (filter?.role === 'wali_kelas' && filter.currentUserId) {
      list = list.filter(
        (h) => h.santri?.kelas && h.santri.kelas.wali_kelas_id === filter.currentUserId
      );
    }

    return list as KesehatanSantri[];
  },

  async createKesehatan(params: {
    santriId: string;
    tanggal: string;
    keluhan: string;
    tindakan?: string;
    status?: 'Dipantau' | 'Sembuh';
  }): Promise<void> {
    const { error } = await supabase.from('kesehatan_santri').insert({
      santri_id: params.santriId,
      tanggal: params.tanggal,
      keluhan: params.keluhan,
      tindakan: params.tindakan || null,
      status: params.status || 'Dipantau',
    });

    if (error) throw new Error(error.message);
  },

  async updateStatusKesehatan(
    id: string,
    status: 'Dipantau' | 'Sembuh',
    tindakan?: string
  ): Promise<void> {
    const updatePayload: any = { status };
    if (tindakan !== undefined) {
      updatePayload.tindakan = tindakan;
    }

    const { error } = await supabase
      .from('kesehatan_santri')
      .update(updatePayload)
      .eq('id', id);

    if (error) throw new Error(error.message);
  },
};

