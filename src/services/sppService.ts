import { supabase } from './supabaseClient';
import { TagihanSPP } from '../types/database.types';

export const sppService = {
  async getTagihanList(filter?: {
    santriId?: string;
    status?: string;
    bulan?: string;
  }): Promise<TagihanSPP[]> {
    let query = supabase
      .from('tagihan_spp')
      .select('*, santri:santri_id(id, nama, asrama, kelas:kelas_id(id, nama))')
      .order('created_at', { ascending: false });

    if (filter?.santriId) {
      query = query.eq('santri_id', filter.santriId);
    }
    if (filter?.status && filter.status !== 'Semua') {
      query = query.eq('status', filter.status);
    }
    if (filter?.bulan && filter.bulan !== 'Semua') {
      query = query.eq('bulan', filter.bulan);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    return (data as any[]) || [];
  },

  async generateBulkSPP(bulan: string, nominal: number = 500000): Promise<{ count: number }> {
    // 1. Get all active santri
    const { data: santriList, error: sErr } = await supabase
      .from('santri')
      .select('id')
      .eq('is_active', true);

    if (sErr) throw new Error(sErr.message);
    if (!santriList || santriList.length === 0) {
      return { count: 0 };
    }

    // 2. Check who already has a bill for this month
    const { data: existing, error: exErr } = await supabase
      .from('tagihan_spp')
      .select('santri_id')
      .eq('bulan', bulan);

    if (exErr) throw new Error(exErr.message);

    const existingSantriIds = new Set((existing || []).map((e) => e.santri_id));

    // 3. Prepare inserts
    const toInsert = santriList
      .filter((s) => !existingSantriIds.has(s.id))
      .map((s) => ({
        santri_id: s.id,
        bulan,
        nominal,
        status: 'belum_bayar',
      }));

    if (toInsert.length === 0) {
      return { count: 0 };
    }

    const { error: insErr } = await supabase.from('tagihan_spp').insert(toInsert);
    if (insErr) throw new Error(insErr.message);

    return { count: toInsert.length };
  },

  async updateStatusTagihan(
    id: string,
    status: 'belum_bayar' | 'menunggu_konfirmasi' | 'lunas',
    catatanAdmin?: string,
    validatedBy?: string
  ): Promise<void> {
    const payload: any = {
      status,
      updated_at: new Date().toISOString(),
    };
    if (catatanAdmin !== undefined) payload.catatan_admin = catatanAdmin;
    if (validatedBy !== undefined) payload.validated_by = validatedBy;

    const { error } = await supabase.from('tagihan_spp').update(payload).eq('id', id);
    if (error) throw new Error(error.message);
  },

  async uploadBuktiBayar(tagihanId: string, file: File): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `spp_${tagihanId}_${Date.now()}.${fileExt}`;
    const filePath = `spp/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('santri')
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw new Error(uploadError.message);

    const { data } = supabase.storage.from('santri').getPublicUrl(filePath);
    const publicUrl = data.publicUrl;

    // Update tagihan status to 'menunggu_konfirmasi'
    const { error: upErr } = await supabase
      .from('tagihan_spp')
      .update({
        bukti_bayar_url: publicUrl,
        status: 'menunggu_konfirmasi',
        updated_at: new Date().toISOString(),
      })
      .eq('id', tagihanId);

    if (upErr) throw new Error(upErr.message);

    return publicUrl;
  },
};

