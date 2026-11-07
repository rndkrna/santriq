import { supabase } from './supabaseClient';
import { Absensi } from '../types/database.types';

export interface AbsensiItem {
  santri_id: string;
  tanggal: string;
  mata_pelajaran?: string;
  status: 'Hadir' | 'Sakit' | 'Izin' | 'Alpha';
  keterangan?: string;
  dicatat_oleh?: string;
}

export interface RekapAbsensi {
  santri_id: string;
  nama: string;
  kelas_nama?: string;
  asrama?: string;
  hadir: number;
  sakit: number;
  izin: number;
  alpha: number;
  total: number;
  persentase_kehadiran: number;
}

export interface RekapMapelItem {
  id?: string;
  mata_pelajaran: string;
  status: 'Hadir' | 'Sakit' | 'Izin' | 'Alpha';
  keterangan?: string;
}

export interface RekapHariItem {
  tanggal: string;
  hari: string;
  tanggal_formatted: string;
  mapel_list: RekapMapelItem[];
}

export interface RekapHarianMapel {
  santri_id: string;
  nama: string;
  kelas_nama: string;
  asrama?: string;
  hari_list: RekapHariItem[];
  stats: {
    hadir: number;
    sakit: number;
    izin: number;
    alpha: number;
    total: number;
    persentase: number;
  };
}

export const absensiService = {
  /**
   * Ambil semua absensi pada tanggal tertentu
   */
  async getAbsensiByTanggal(tanggal: string): Promise<Absensi[]> {
    const { data, error } = await supabase
      .from('absensi')
      .select(
        '*, santri:santri_id(id, nama, asrama, kelas:kelas_id(id, nama)), pencatat:dicatat_oleh(id, name)'
      )
      .eq('tanggal', tanggal)
      .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);
    return (data as unknown as Absensi[]) || [];
  },

  /**
   * Ambil absensi per kelas pada tanggal tertentu
   */
  async getAbsensiByKelas(kelasId: string, tanggal: string): Promise<Absensi[]> {
    const { data, error } = await supabase
      .from('absensi')
      .select(
        '*, santri:santri_id!inner(id, nama, asrama, kelas:kelas_id(id, nama)), pencatat:dicatat_oleh(id, name)'
      )
      .eq('tanggal', tanggal)
      .eq('santri.kelas_id', kelasId)
      .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);
    return (data as unknown as Absensi[]) || [];
  },

  /**
   * Ambil absensi per asrama pada tanggal tertentu
   */
  async getAbsensiByAsrama(asrama: string, tanggal: string): Promise<Absensi[]> {
    const { data, error } = await supabase
      .from('absensi')
      .select(
        '*, santri:santri_id!inner(id, nama, asrama, kelas:kelas_id(id, nama)), pencatat:dicatat_oleh(id, name)'
      )
      .eq('tanggal', tanggal)
      .eq('santri.asrama', asrama)
      .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);
    return (data as unknown as Absensi[]) || [];
  },

  /**
   * Ambil riwayat absensi santri dalam satu bulan
   * bulan format: 'YYYY-MM'
   */
  async getAbsensiSantri(santriId: string, bulan: string): Promise<Absensi[]> {
    const startDate = `${bulan}-01`;
    const endDate = new Date(
      parseInt(bulan.split('-')[0]),
      parseInt(bulan.split('-')[1]),
      0
    )
      .toISOString()
      .split('T')[0];

    const { data, error } = await supabase
      .from('absensi')
      .select('*, santri:santri_id(id, nama, kelas:kelas_id(id, nama))')
      .eq('santri_id', santriId)
      .gte('tanggal', startDate)
      .lte('tanggal', endDate)
      .order('tanggal', { ascending: true });

    if (error) throw new Error(error.message);
    return (data as unknown as Absensi[]) || [];
  },

  /**
   * Simpan/update absensi satu santri (upsert)
   */
  async saveAbsensi(
    santriId: string,
    tanggal: string,
    status: string,
    keterangan: string,
    dicatatOleh: string,
    mataPelajaran?: string
  ): Promise<void> {
    const { error } = await supabase.from('absensi').upsert(
      {
        santri_id: santriId,
        tanggal,
        mata_pelajaran: mataPelajaran || null,
        status,
        keterangan: keterangan || null,
        dicatat_oleh: dicatatOleh || null,
      },
      { onConflict: 'santri_id,tanggal' }
    );

    if (error) throw new Error(error.message);
  },

  /**
   * Simpan banyak absensi sekaligus (batch upsert)
   */
  async batchSaveAbsensi(items: AbsensiItem[]): Promise<void> {
    if (items.length === 0) return;

    const payload = items.map((item) => ({
      santri_id: item.santri_id,
      tanggal: item.tanggal,
      mata_pelajaran: item.mata_pelajaran || null,
      status: item.status,
      keterangan: item.keterangan || null,
      dicatat_oleh: item.dicatat_oleh || null,
    }));

    // First attempt: upsert with mata_pelajaran
    const { error } = await supabase
      .from('absensi')
      .upsert(payload, { onConflict: 'santri_id,tanggal' });

    if (error) {
      if (error.message?.includes('mata_pelajaran')) {
        // Fallback: embed mapel into keterangan if column does not exist yet
        const fallbackPayload = items.map((item) => ({
          santri_id: item.santri_id,
          tanggal: item.tanggal,
          status: item.status,
          keterangan: item.mata_pelajaran
            ? `[Mapel: ${item.mata_pelajaran}] ${item.keterangan || ''}`.trim()
            : item.keterangan || null,
          dicatat_oleh: item.dicatat_oleh || null,
        }));
        const { error: err2 } = await supabase
          .from('absensi')
          .upsert(fallbackPayload, { onConflict: 'santri_id,tanggal' });
        if (err2) throw new Error(err2.message);
        return;
      }
      throw new Error(error.message);
    }
  },

  /**
   * Rekap absensi per bulan (opsional: filter per kelas, per asrama, dan per mata pelajaran)
   * bulan format: 'YYYY-MM'
   */
  async getRekapAbsensi(
    bulan: string,
    kelasId?: string,
    asrama?: string,
    mataPelajaran?: string
  ): Promise<RekapAbsensi[]> {
    const startDate = `${bulan}-01`;
    const endDate = new Date(
      parseInt(bulan.split('-')[0]),
      parseInt(bulan.split('-')[1]),
      0
    )
      .toISOString()
      .split('T')[0];

    let query = supabase
      .from('absensi')
      .select('santri_id, status, keterangan, santri:santri_id(id, nama, asrama, kelas:kelas_id(id, nama))')
      .gte('tanggal', startDate)
      .lte('tanggal', endDate);

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    const rawData = (data as unknown as Array<{
      santri_id: string;
      status: string;
      keterangan?: string | null;
      mata_pelajaran?: string | null;
      santri: {
        id: string;
        nama: string;
        asrama?: string | null;
        kelas: { id?: string; nama?: string } | null;
      } | null;
    }>) || [];

    // Filter per kelas dan/atau per asrama jika diperlukan
    let filtered = rawData;
    if (kelasId) {
      filtered = filtered.filter((r) => r.santri?.kelas?.id === kelasId);
    }
    if (asrama) {
      filtered = filtered.filter((r) => r.santri?.asrama === asrama);
    }

    // Filter per mata pelajaran jika dipilih
    if (mataPelajaran && mataPelajaran !== 'Semua') {
      filtered = filtered.filter((r) => {
        if (r.mata_pelajaran === mataPelajaran) return true;
        if (r.keterangan && r.keterangan.includes(`[Mapel: ${mataPelajaran}]`)) return true;
        return false;
      });
    }

    // Agregasi per santri
    const map: Record<string, RekapAbsensi> = {};
    for (const row of filtered) {
      const id = row.santri_id;
      if (!map[id]) {
        map[id] = {
          santri_id: id,
          nama: row.santri?.nama || '-',
          kelas_nama: row.santri?.kelas?.nama || '-',
          asrama: row.santri?.asrama || '-',
          hadir: 0,
          sakit: 0,
          izin: 0,
          alpha: 0,
          total: 0,
          persentase_kehadiran: 0,
        };
      }
      map[id].total++;
      if (row.status === 'Hadir') map[id].hadir++;
      else if (row.status === 'Sakit') map[id].sakit++;
      else if (row.status === 'Izin') map[id].izin++;
      else if (row.status === 'Alpha') map[id].alpha++;
    }

    // Hitung persentase
    const result = Object.values(map).map((r) => ({
      ...r,
      persentase_kehadiran: r.total > 0 ? Math.round((r.hadir / r.total) * 100) : 0,
    }));

    // Urutkan berdasarkan nama
    result.sort((a, b) => a.nama.localeCompare(b.nama));
    return result;
  },

  /**
   * Rekap detail per santri, dikelompokkan per hari dan per mata pelajaran
   * Format: Santri -> Hari (misal: Hari Senin) -> Mapel (misal: IPS - Hadir, MTK - Hadir, dll)
   */
  async getRekapDetailHarian(
    bulan: string,
    kelasId?: string,
    asrama?: string,
    mataPelajaran?: string
  ): Promise<RekapHarianMapel[]> {
    const startDate = `${bulan}-01`;
    const endDate = new Date(
      parseInt(bulan.split('-')[0]),
      parseInt(bulan.split('-')[1]),
      0
    )
      .toISOString()
      .split('T')[0];

    const { data, error } = await supabase
      .from('absensi')
      .select('id, santri_id, tanggal, mata_pelajaran, status, keterangan, santri:santri_id(id, nama, asrama, kelas:kelas_id(id, nama))')
      .gte('tanggal', startDate)
      .lte('tanggal', endDate)
      .order('tanggal', { ascending: true });

    if (error) throw new Error(error.message);

    const rawData = (data as unknown as Array<{
      id: string;
      santri_id: string;
      tanggal: string;
      status: 'Hadir' | 'Sakit' | 'Izin' | 'Alpha';
      keterangan?: string | null;
      mata_pelajaran?: string | null;
      santri: {
        id: string;
        nama: string;
        asrama?: string | null;
        kelas: { id?: string; nama?: string } | null;
      } | null;
    }>) || [];

    // Filter per kelas dan/atau asrama
    let filtered = rawData;
    if (kelasId) {
      filtered = filtered.filter((r) => r.santri?.kelas?.id === kelasId);
    }
    if (asrama) {
      filtered = filtered.filter((r) => r.santri?.asrama === asrama);
    }

    // Filter per mata pelajaran jika spesifik
    if (mataPelajaran && mataPelajaran !== 'Semua') {
      filtered = filtered.filter((r) => {
        const mapel =
          r.mata_pelajaran ||
          r.keterangan?.match(/\[Mapel:\s*(.*?)\]/)?.[1] ||
          '';
        return mapel.toLowerCase() === mataPelajaran.toLowerCase();
      });
    }

    const santriMap: Record<
      string,
      {
        santri_id: string;
        nama: string;
        kelas_nama: string;
        asrama: string;
        dates: Record<
          string,
          {
            tanggal: string;
            mapel_list: RekapMapelItem[];
          }
        >;
        stats: {
          hadir: number;
          sakit: number;
          izin: number;
          alpha: number;
          total: number;
        };
      }
    > = {};

    for (const row of filtered) {
      const sId = row.santri_id;
      if (!santriMap[sId]) {
        santriMap[sId] = {
          santri_id: sId,
          nama: row.santri?.nama || '-',
          kelas_nama: row.santri?.kelas?.nama || '-',
          asrama: row.santri?.asrama || '-',
          dates: {},
          stats: { hadir: 0, sakit: 0, izin: 0, alpha: 0, total: 0 },
        };
      }

      // Ambil mata pelajaran
      let mapel = row.mata_pelajaran;
      let cleanKet = row.keterangan || '';
      if (!mapel && row.keterangan && row.keterangan.includes('[Mapel:')) {
        const match = row.keterangan.match(/\[Mapel:\s*(.*?)\]/);
        if (match) {
          mapel = match[1].trim();
          cleanKet = row.keterangan.replace(/\[Mapel:\s*.*?\]\s*/g, '').trim();
        }
      }
      if (!mapel) mapel = 'Umum';

      // Update counter
      santriMap[sId].stats.total++;
      if (row.status === 'Hadir') santriMap[sId].stats.hadir++;
      else if (row.status === 'Sakit') santriMap[sId].stats.sakit++;
      else if (row.status === 'Izin') santriMap[sId].stats.izin++;
      else if (row.status === 'Alpha') santriMap[sId].stats.alpha++;

      // Kelompokkan per tanggal
      if (!santriMap[sId].dates[row.tanggal]) {
        santriMap[sId].dates[row.tanggal] = {
          tanggal: row.tanggal,
          mapel_list: [],
        };
      }

      santriMap[sId].dates[row.tanggal].mapel_list.push({
        id: row.id,
        mata_pelajaran: mapel,
        status: row.status,
        keterangan: cleanKet || undefined,
      });
    }

    const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const BULAN_INDO = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    const result: RekapHarianMapel[] = Object.values(santriMap).map((item) => {
      const datesArray = Object.values(item.dates).sort((a, b) =>
        a.tanggal.localeCompare(b.tanggal)
      );

      const hari_list: RekapHariItem[] = datesArray.map((d) => {
        const [y, m, dt] = d.tanggal.split('-').map(Number);
        const dateObj = new Date(y, m - 1, dt);
        const namaHari = NAMA_HARI[dateObj.getDay()] || 'Hari';
        const namaBulan = BULAN_INDO[m - 1] || '';
        const tanggalFormatted = `Hari ${namaHari}, ${dt} ${namaBulan} ${y}`;

        return {
          tanggal: d.tanggal,
          hari: `Hari ${namaHari}`,
          tanggal_formatted: tanggalFormatted,
          mapel_list: d.mapel_list,
        };
      });

      const total = item.stats.total;
      const persentase = total > 0 ? Math.round((item.stats.hadir / total) * 100) : 0;

      return {
        santri_id: item.santri_id,
        nama: item.nama,
        kelas_nama: item.kelas_nama,
        asrama: item.asrama,
        hari_list,
        stats: {
          ...item.stats,
          persentase,
        },
      };
    });

    result.sort((a, b) => a.nama.localeCompare(b.nama));
    return result;
  },
};
