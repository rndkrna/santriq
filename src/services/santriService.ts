import { supabase } from './supabaseClient';
import { Santri } from '../types/database.types';

export const santriService = {
  async getAllSantri(role?: string, currentUserId?: string, search?: string): Promise<Santri[]> {
    let query = supabase
      .from('santri')
      .select('*, kelas:kelas_id(id, nama, wali_kelas_id), wali_santri:wali_santri_id(id, name, email, phone)')
      .order('nama', { ascending: true });

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    let list = (data as any[]) || [];

    // Filter by wali_kelas if needed
    if (role === 'wali_kelas' && currentUserId) {
      list = list.filter((s) => s.kelas && s.kelas.wali_kelas_id === currentUserId);
    }

    // Filter by search query
    if (search && search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          (s.nama || '').toLowerCase().includes(q) ||
          (s.asrama || '').toLowerCase().includes(q) ||
          (s.kelas?.nama || '').toLowerCase().includes(q)
      );
    }

    return list as Santri[];
  },

  async getSantriByWaliId(waliId: string): Promise<Santri[]> {
    const { data, error } = await supabase
      .from('santri')
      .select('*, kelas:kelas_id(id, nama, wali_kelas_id), wali_santri:wali_santri_id(id, name, email, phone)')
      .eq('wali_santri_id', waliId)
      .order('nama', { ascending: true });

    if (error) throw new Error(error.message);
    return (data as any[]) || [];
  },

  async getSantriById(id: string): Promise<Santri | null> {
    const { data, error } = await supabase
      .from('santri')
      .select('*, kelas:kelas_id(id, nama, wali_kelas_id), wali_santri:wali_santri_id(id, name, email, phone)')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data as any;
  },

  async createSantri(santriData: {
    nama: string;
    kelas_id?: string | null;
    wali_santri_id?: string | null;
    asrama?: string | null;
    jajan_limit?: number;
    saldo_jajan?: number;
  }): Promise<Santri> {
    const { data, error } = await supabase
      .from('santri')
      .insert({
        nama: santriData.nama,
        kelas_id: santriData.kelas_id || null,
        wali_santri_id: santriData.wali_santri_id || null,
        asrama: santriData.asrama || null,
        jajan_limit: santriData.jajan_limit || 0,
        saldo_jajan: santriData.saldo_jajan || 0,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Santri;
  },

  async updateSantri(id: string, santriData: Partial<Santri>): Promise<void> {
    const { error } = await supabase
      .from('santri')
      .update({
        nama: santriData.nama,
        kelas_id: santriData.kelas_id || null,
        wali_santri_id: santriData.wali_santri_id || null,
        asrama: santriData.asrama || null,
        jajan_limit: santriData.jajan_limit,
        saldo_jajan: santriData.saldo_jajan,
        is_active: santriData.is_active,
      })
      .eq('id', id);

    if (error) throw new Error(error.message);
  },

  async deleteSantri(id: string): Promise<void> {
    const { error } = await supabase.from('santri').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  async uploadPhoto(file: File): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `santri_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const filePath = `photos/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('santri')
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw new Error(uploadError.message);

    const { data } = supabase.storage.from('santri').getPublicUrl(filePath);
    return data.publicUrl;
  },
};

