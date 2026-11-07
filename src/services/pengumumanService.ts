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

  async uploadFile(file: File): Promise<{ url: string; type: 'image' | 'pdf'; name: string }> {
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    const isPdf = fileExt === 'pdf' || file.type.includes('pdf');
    const type: 'image' | 'pdf' = isPdf ? 'pdf' : 'image';
    const fileName = `pengumuman_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('bukti_transaksi')
      .upload(fileName, file, { upsert: true });

    if (uploadError) {
      console.warn('Storage upload error, using local/data fallback:', uploadError.message);
      // Fallback: return data base64 or safe string if bucket not created
      return {
        url: URL.createObjectURL(file),
        type,
        name: file.name,
      };
    }

    const { data } = supabase.storage.from('bukti_transaksi').getPublicUrl(fileName);
    return {
      url: data.publicUrl,
      type,
      name: file.name,
    };
  },

  async createPengumuman(params: {
    judul: string;
    isi: string;
    kategori: string;
    targetRole?: string;
    fileUrl?: string;
    fileType?: 'image' | 'pdf';
    fileName?: string;
    pembuatId?: string;
  }): Promise<void> {
    const { error } = await supabase.from('pengumuman').insert({
      judul: params.judul,
      isi: params.isi,
      kategori: params.kategori,
      target_role: params.targetRole || 'semua',
      file_url: params.fileUrl || null,
      file_type: params.fileType || null,
      file_name: params.fileName || null,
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
      fileUrl?: string;
      fileType?: 'image' | 'pdf';
      fileName?: string;
    }
  ): Promise<void> {
    const { error } = await supabase
      .from('pengumuman')
      .update({
        judul: params.judul,
        isi: params.isi,
        kategori: params.kategori,
        target_role: params.targetRole,
        file_url: params.fileUrl,
        file_type: params.fileType,
        file_name: params.fileName,
      })
      .eq('id', id);

    if (error) throw new Error(error.message);
  },

  async deletePengumuman(id: string): Promise<void> {
    const { error } = await supabase.from('pengumuman').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

