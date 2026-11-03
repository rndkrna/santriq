import { supabase } from './supabaseClient';
import { Pengumuman } from '../types/database.types';

export const pengumumanService = {
  async getPengumumanList(role?: string): Promise<Pengumuman[]> {
    const { data, error } = await supabase
      .from('pengumuman')
      .select('*, pembuat:pembuat_id(id, name)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    let list = (data as any[]) || [];

    if (role && role !== 'super_admin' && role !== 'admin') {
      list = list.filter((p) => !p.target_role || p.target_role === 'semua' || p.target_role === role);
    }

    return list as Pengumuman[];
  },

  async createPengumuman(params: {
    judul: string;
    isi: string;
    kategori: string;
    targetRole?: string;
    pembuatId?: string;
  }): Promise<void> {
    const { error } = await supabase.from('pengumuman').insert({
      judul: params.judul,
      isi: params.isi,
      kategori: params.kategori,
      target_role: params.targetRole || 'semua',
      pembuat_id: params.pembuatId || null,
    });

    if (error) throw new Error(error.message);
  },

  async updatePengumuman(
    id: string,
    params: {
      judul: string;
      isi: string;
      kategori: string;
      targetRole?: string;
    }
  ): Promise<void> {
    const { error } = await supabase
      .from('pengumuman')
      .update({
        judul: params.judul,
        isi: params.isi,
        kategori: params.kategori,
        target_role: params.targetRole,
      })
      .eq('id', id);

    if (error) throw new Error(error.message);
  },

  async deletePengumuman(id: string): Promise<void> {
    const { error } = await supabase.from('pengumuman').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

