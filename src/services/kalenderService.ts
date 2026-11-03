import { supabase } from './supabaseClient';
import { KalenderKegiatan } from '../types/database.types';

export interface KalenderEventParsed extends KalenderKegiatan {
  lokasi: string;
  waktu: string;
  kategori: string;
}

export function parseKalenderDeskripsi(deskripsi?: string | null): {
  lokasi: string;
  waktu: string;
  kategori: string;
} {
  if (!deskripsi) return { lokasi: '', waktu: '', kategori: 'Umum' };
  const parts = deskripsi.split('||');
  return {
    lokasi: parts[0] || '',
    waktu: parts[1] || '',
    kategori: parts[2] || 'Umum',
  };
}

export function formatKalenderDeskripsi(lokasi: string, waktu: string, kategori: string): string {
  return `${lokasi || '-'}||${waktu || '-'}||${kategori || 'Umum'}`;
}

export const kalenderService = {
  async getEvents(): Promise<KalenderEventParsed[]> {
    const { data, error } = await supabase
      .from('kalender_kegiatan')
      .select('*')
      .order('tanggal', { ascending: true });

    if (error) throw new Error(error.message);

    return (data || []).map((e: KalenderKegiatan) => {
      const parsed = parseKalenderDeskripsi(e.deskripsi);
      return {
        ...e,
        ...parsed,
      };
    });
  },

  async createEvent(params: {
    judul: string;
    tanggal: string;
    lokasi: string;
    waktu: string;
    kategori: string;
  }): Promise<void> {
    const deskripsi = formatKalenderDeskripsi(params.lokasi, params.waktu, params.kategori);
    const { error } = await supabase.from('kalender_kegiatan').insert({
      judul: params.judul,
      tanggal: params.tanggal,
      deskripsi,
    });

    if (error) throw new Error(error.message);
  },

  async updateEvent(
    id: string,
    params: {
      judul: string;
      tanggal: string;
      lokasi: string;
      waktu: string;
      kategori: string;
    }
  ): Promise<void> {
    const deskripsi = formatKalenderDeskripsi(params.lokasi, params.waktu, params.kategori);
    const { error } = await supabase
      .from('kalender_kegiatan')
      .update({
        judul: params.judul,
        tanggal: params.tanggal,
        deskripsi,
      })
      .eq('id', id);

    if (error) throw new Error(error.message);
  },

  async deleteEvent(id: string): Promise<void> {
    const { error } = await supabase.from('kalender_kegiatan').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

