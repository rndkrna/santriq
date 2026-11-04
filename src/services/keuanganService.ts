import { supabase } from './supabaseClient';
import { TransaksiKeuangan } from '../types/database.types';

export const keuanganService = {
  async getTransaksiList(filter?: {
    santriId?: string;
    jenis?: string;
    search?: string;
  }): Promise<TransaksiKeuangan[]> {
    let query = supabase
      .from('transaksi_keuangan')
      .select('*, santri:santri_id(id, nama, asrama, kelas:kelas_id(id, nama)), admin:admin_id(id, name)')
      .order('created_at', { ascending: false });

    if (filter?.santriId) {
      query = query.eq('santri_id', filter.santriId);
    }
    if (filter?.jenis && filter.jenis !== 'Semua') {
      query = query.eq('jenis', filter.jenis);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    let list = (data as any[]) || [];
    if (filter?.search && filter.search.trim()) {
      const q = filter.search.toLowerCase();
      list = list.filter(
        (t) =>
          (t.santri?.nama || '').toLowerCase().includes(q) ||
          (t.keterangan || '').toLowerCase().includes(q)
      );
    }

    return list as TransaksiKeuangan[];
  },

  async createTransaksi(params: {
    santriId: string;
    jenis: 'Pemasukan' | 'Pengeluaran';
    nominal: number;
    keterangan?: string;
    buktiFotoPath?: string;
    adminId?: string;
  }): Promise<void> {
    const { data: santri, error: sErr } = await supabase
      .from('santri')
      .select('saldo_jajan')
      .eq('id', params.santriId)
      .single();

    if (sErr) throw new Error(sErr.message);

    const currentSaldo = Number(santri.saldo_jajan || 0);
    const newSaldo =
      params.jenis === 'Pemasukan'
        ? currentSaldo + params.nominal
        : currentSaldo - params.nominal;

    // Insert transaction
    const { error: tErr } = await supabase.from('transaksi_keuangan').insert({
      santri_id: params.santriId,
      jenis: params.jenis,
      nominal: params.nominal,
      keterangan: params.keterangan || null,
      bukti_foto_path: params.buktiFotoPath || null,
      admin_id: params.adminId || null,
    });

    if (tErr) throw new Error(tErr.message);

    // Update santri balance
    const { error: upErr } = await supabase
      .from('santri')
      .update({ saldo_jajan: newSaldo })
      .eq('id', params.santriId);

    if (upErr) throw new Error(upErr.message);
  },

  async updateJajanLimit(santriId: string, limit: number): Promise<void> {
    const { error } = await supabase
      .from('santri')
      .update({ jajan_limit: limit })
      .eq('id', santriId);

    if (error) throw new Error(error.message);
  },

  async uploadBuktiFoto(file: File): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `bukti_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const filePath = `transaksi/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('santri')
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw new Error(uploadError.message);

    const { data } = supabase.storage.from('santri').getPublicUrl(filePath);
    return data.publicUrl;
  },
};

