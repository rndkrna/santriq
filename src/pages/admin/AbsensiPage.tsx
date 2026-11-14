import React, { useState, useEffect, useCallback } from 'react';
import {
  ClipboardList,
  FileText,
  Download,
  Search,
  Building,
  DoorOpen,
  Calendar,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Printer,
  LayoutGrid,
  ListFilter,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import {
  absensiService,
  AbsensiItem,
  RekapAbsensi,
  RekapHarianMapel,
  RekapHariItem,
  RekapMapelItem,
} from '../../services/absensiService';
import { masterService } from '../../services/masterService';
import { santriService } from '../../services/santriService';
import { Absensi, Kelas, Asrama, Santri } from '../../types/database.types';
import { getMapelByKelas } from '../../constants/kurikulumData';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { TabDropdown } from '../../components/common/TabDropdown';

type TabType = 'harian' | 'rekap' | 'riwayat';
type StatusAbsensi = 'Hadir' | 'Sakit' | 'Izin' | 'Alpha';

const STATUS_CONFIG: Record<StatusAbsensi, { label: string; badgeVariant: 'success' | 'warning' | 'info' | 'danger'; bg: string; activeBg: string }> = {
  Hadir: { label: 'Hadir', badgeVariant: 'success', bg: 'bg-emerald-50 text-emerald-700 border border-emerald-200', activeBg: 'bg-emerald-500 text-white border-emerald-500' },
  Sakit: { label: 'Sakit', badgeVariant: 'warning', bg: 'bg-amber-50 text-amber-700 border border-amber-200', activeBg: 'bg-amber-500 text-white border-amber-500' },
  Izin: { label: 'Izin', badgeVariant: 'info', bg: 'bg-sky-50 text-sky-700 border border-sky-200', activeBg: 'bg-sky-500 text-white border-sky-500' },
  Alpha: { label: 'Alpha', badgeVariant: 'danger', bg: 'bg-rose-50 text-rose-700 border border-rose-200', activeBg: 'bg-rose-500 text-white border-rose-500' },
};

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

function getThisMonthString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getDaysInMonth(bulan: string): number {
  const [y, m] = bulan.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

function getFirstDayOfMonth(bulan: string): number {
  const [y, m] = bulan.split('-').map(Number);
  return new Date(y, m - 1, 1).getDay();
}

function formatTanggalIndo(tanggal: string): string {
  const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const [y, m, d] = tanggal.split('-').map(Number);
  return `${d} ${bulan[m - 1]} ${y}`;
}

// --- Tab 1: Absensi Harian (Bisa Per Kelas / Per Asrama) ---
interface AbsensiHarianTabProps {
  kelasList: Kelas[];
  asramaList: Asrama[];
  userId: string;
}

const AbsensiHarianTab: React.FC<AbsensiHarianTabProps> = ({ kelasList, asramaList, userId }) => {
  const { toast } = useDialog();
  const [tanggal, setTanggal] = useState(getTodayString());
  const [filterMode, setFilterMode] = useState<'kelas' | 'asrama'>('kelas');
  const [selectedKelasId, setSelectedKelasId] = useState('');
  const [selectedAsrama, setSelectedAsrama] = useState('');
  const [kategoriMapel, setKategoriMapel] = useState<'KBM Pagi' | 'KBM Siang'>('KBM Pagi');
  const [selectedMapel, setSelectedMapel] = useState('');
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [absensiMap, setAbsensiMap] = useState<Record<string, { status: StatusAbsensi; keterangan: string }>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (kelasList.length > 0 && !selectedKelasId) {
      setSelectedKelasId(kelasList[0].id);
    }
  }, [kelasList, selectedKelasId]);

  useEffect(() => {
    if (asramaList.length > 0 && !selectedAsrama) {
      setSelectedAsrama(asramaList[0].nama);
    }
  }, [asramaList, selectedAsrama]);

  // Dapatkan nama kelas yang sedang dipilih
  const currentKelasObj = kelasList.find((k) => k.id === selectedKelasId);
  const currentKelasNama = currentKelasObj?.nama || 'Kelas 7 A';

  // Daftar mapel per kelas & kategori
  const availableMapelList = getMapelByKelas(currentKelasNama, kategoriMapel);

  // Set default mapel
  useEffect(() => {
    if (availableMapelList.length > 0 && (!selectedMapel || !availableMapelList.includes(selectedMapel))) {
      setSelectedMapel(availableMapelList[0]);
    }
  }, [availableMapelList, selectedMapel]);

  const loadData = useCallback(async () => {
    if (!tanggal) return;
    if (filterMode === 'kelas' && !selectedKelasId) return;
    if (filterMode === 'asrama' && !selectedAsrama) return;

    setIsLoading(true);
    try {
      let santri: Santri[] = [];
      try {
        santri = await santriService.getAllSantri(undefined, undefined);
      } catch (e) {
        console.error('Gagal memuat daftar santri:', e);
      }

      let absensiList: Absensi[] = [];
      try {
        absensiList = await absensiService.getAbsensiByTanggal(tanggal);
        // Filter jika absensi spesifik mata pelajaran
        if (selectedMapel) {
          absensiList = absensiList.filter((a) => !a.mata_pelajaran || a.mata_pelajaran === selectedMapel);
        }
      } catch (e) {
        console.warn('Gagal memuat catatan absensi:', e);
      }

      const filtered = santri.filter((s) => {
        if (!s.is_active) return false;
        if (filterMode === 'kelas') {
          return s.kelas_id === selectedKelasId;
        }
        return s.asrama === selectedAsrama;
      });
      setSantriList(filtered);

      const map: Record<string, { status: StatusAbsensi; keterangan: string }> = {};
      absensiList.forEach((a) => {
        map[a.santri_id] = {
          status: a.status as StatusAbsensi,
          keterangan: a.keterangan || '',
        };
      });
      setAbsensiMap(map);
    } catch (e) {
      console.error('Gagal memuat data absensi:', e);
    } finally {
      setIsLoading(false);
    }
  }, [filterMode, selectedKelasId, selectedAsrama, tanggal, selectedMapel]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSetStatus = (santriId: string, status: StatusAbsensi) => {
    setAbsensiMap((prev) => ({
      ...prev,
      [santriId]: { status, keterangan: prev[santriId]?.keterangan || '' },
    }));
  };

  const handleSetKeterangan = (santriId: string, keterangan: string) => {
    setAbsensiMap((prev) => ({
      ...prev,
      [santriId]: { status: prev[santriId]?.status || 'Hadir', keterangan },
    }));
  };

  const handleSimpan = async () => {
    const items: AbsensiItem[] = santriList.map((s) => ({
      santri_id: s.id,
      tanggal,
      mata_pelajaran: filterMode === 'kelas' ? selectedMapel : undefined,
      status: absensiMap[s.id]?.status || 'Hadir',
      keterangan: absensiMap[s.id]?.keterangan || '',
      dicatat_oleh: userId,
    }));

    if (items.length === 0) {
      toast('Tidak ada santri pada filter ini.', 'info');
      return;
    }

    setIsSaving(true);
    try {
      await absensiService.batchSaveAbsensi(items);
      toast('Absensi berhasil disimpan!', 'success');
    } catch (e: any) {
      console.error('Error saving absensi:', e);
      if (e?.message?.includes('absensi') || e?.message?.includes('schema cache')) {
        toast('Tabel absensi belum ada di database. Silakan jalankan absensi_schema.sql di Supabase SQL Editor.', 'error');
      } else {
        toast('Gagal menyimpan absensi: ' + (e?.message || 'Coba lagi'), 'error');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const setAllStatus = (status: StatusAbsensi) => {
    const map: Record<string, { status: StatusAbsensi; keterangan: string }> = {};
    santriList.forEach((s) => {
      map[s.id] = { status, keterangan: absensiMap[s.id]?.keterangan || '' };
    });
    setAbsensiMap(map);
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="p-4 space-y-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
        {/* Toggle Mode: Per Kelas / Per Asrama */}
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
          <span className="text-xs font-semibold text-slate-500">Mode Absensi:</span>
          <div className="flex bg-slate-100 p-0.5 rounded-xl">
            <button
              type="button"
              onClick={() => setFilterMode('kelas')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterMode === 'kelas'
                  ? 'bg-white text-[#435B48] shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <DoorOpen className="h-3.5 w-3.5" />
              <span>Per Kelas</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('asrama')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterMode === 'asrama'
                  ? 'bg-white text-[#435B48] shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Building className="h-3.5 w-3.5" />
              <span>Per Asrama</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Tanggal</label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">
              {filterMode === 'kelas' ? 'Pilih Ruang Kelas' : 'Pilih Gedung Asrama'}
            </label>
            {filterMode === 'kelas' ? (
              <select
                value={selectedKelasId}
                onChange={(e) => setSelectedKelasId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              >
                <option value="">Pilih Kelas</option>
                {kelasList.map((k) => (
                  <option key={k.id} value={k.id}>{k.nama}</option>
                ))}
              </select>
            ) : (
              <select
                value={selectedAsrama}
                onChange={(e) => setSelectedAsrama(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              >
                <option value="">Pilih Asrama</option>
                {asramaList.map((a) => (
                  <option key={a.id} value={a.nama}>{a.nama}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Pemilih Mata Pelajaran (Khusus Mode Per Kelas / Jam Pelajaran) */}
        {filterMode === 'kelas' && (
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                Kategori Mata Pelajaran
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setKategoriMapel('KBM Pagi')}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                    kategoriMapel === 'KBM Pagi'
                      ? 'bg-[#435B48] text-white border-[#435B48]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Sekolah (Pagi)
                </button>
                <button
                  type="button"
                  onClick={() => setKategoriMapel('KBM Siang')}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                    kategoriMapel === 'KBM Siang'
                      ? 'bg-[#435B48] text-white border-[#435B48]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Pondok (Siang)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                Mata Pelajaran yang Sedang Berlangsung *
              </label>
              <select
                value={selectedMapel}
                onChange={(e) => setSelectedMapel(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              >
                {availableMapelList.map((m, idx) => (
                  <option key={m} value={m}>
                    {idx + 1}. {m}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                Absensi dicatat per jam mata pelajaran ({currentKelasNama})
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {!isLoading && santriList.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-500 font-medium">Set semua:</span>
          {(Object.keys(STATUS_CONFIG) as StatusAbsensi[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setAllStatus(s)}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 transition-all shadow-2xs cursor-pointer"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  s === 'Hadir'
                    ? 'bg-emerald-500'
                    : s === 'Sakit'
                    ? 'bg-amber-500'
                    : s === 'Izin'
                    ? 'bg-sky-500'
                    : 'bg-rose-500'
                }`}
              />
              <span>{STATUS_CONFIG[s].label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Santri List */}
      <div className="bg-white rounded-2xl border border-slate-100/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin h-8 w-8 border-b-2 border-[#435B48] rounded-full" />
          </div>
        ) : santriList.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <ClipboardList className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="font-semibold text-sm">
              Belum ada santri di {filterMode === 'kelas' ? 'kelas ini' : 'asrama ini'}
            </p>
            <p className="text-xs mt-1">Pilih filter lain atau tambahkan data santri terlebih dahulu</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {santriList.map((santri, idx) => {
              const current = absensiMap[santri.id];
              return (
                <div key={santri.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-full bg-[#435B48]/10 text-[#435B48] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-slate-800 text-sm">{santri.nama}</p>
                        {santri.kelas?.nama && (
                          <span className="text-[11px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md font-medium border border-emerald-100">
                            Kelas {santri.kelas.nama}
                          </span>
                        )}
                        {santri.asrama && (
                          <span className="text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-medium border border-blue-100">
                            {santri.asrama}
                          </span>
                        )}
                      </div>

                      {/* Status Dropdown & Keterangan Input */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-2.5">
                        {/* Status Dropdown Selector (Tanpa warna teks, bersih dan netral) */}
                        <div className="sm:w-36 shrink-0">
                          <select
                            value={current?.status || 'Hadir'}
                            onChange={(e) => handleSetStatus(santri.id, e.target.value as StatusAbsensi)}
                            className="w-full text-xs font-semibold rounded-xl px-3 py-2 border border-slate-200 bg-white text-slate-800 transition-all focus:outline-none focus:ring-2 focus:ring-[#435B48]/20 focus:border-[#435B48] cursor-pointer"
                          >
                            {(Object.keys(STATUS_CONFIG) as StatusAbsensi[]).map((s) => (
                              <option key={s} value={s} className="text-slate-800 bg-white">
                                {STATUS_CONFIG[s].label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Keterangan Input */}
                        <div className="flex-1 min-w-0">
                          <input
                            type="text"
                            placeholder="Keterangan"
                            value={current?.keterangan || ''}
                            onChange={(e) => handleSetKeterangan(santri.id, e.target.value)}
                            className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#435B48]/20 focus:border-[#435B48]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Simpan */}
        {!isLoading && santriList.length > 0 && (
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">
              Total {santriList.length} santri ({filterMode === 'kelas' ? 'Per Kelas' : 'Per Asrama'})
            </span>
            <Button
              variant="secondary"
              size="sm"
              isLoading={isSaving}
              onClick={handleSimpan}
            >
              Simpan Absensi
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Tab 2: Rekap Absensi (Per Kelas & Per Asrama & Per Mapel) ---
interface RekapTabProps {
  kelasList: Kelas[];
  asramaList: Asrama[];
}

const RekapTab: React.FC<RekapTabProps> = ({ kelasList, asramaList }) => {
  const [bulan, setBulan] = useState(getThisMonthString());
  const [selectedKelasId, setSelectedKelasId] = useState('');
  const [selectedAsrama, setSelectedAsrama] = useState('');
  const [selectedMapel, setSelectedMapel] = useState('Semua');
  const [searchSantri, setSearchSantri] = useState('');
  const [viewMode, setViewMode] = useState<'detail' | 'table'>('detail');
  const [rekapList, setRekapList] = useState<RekapAbsensi[]>([]);
  const [detailList, setDetailList] = useState<RekapHarianMapel[]>([]);
  const [expandedSantri, setExpandedSantri] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(false);

  const selectedKelas = kelasList.find((k) => k.id === selectedKelasId);
  const mapelPagiList = getMapelByKelas(selectedKelas?.nama || 'Kelas 7 A', 'KBM Pagi');
  const mapelSiangList = getMapelByKelas(selectedKelas?.nama || 'Kelas 7 A', 'KBM Siang');

  const loadRekap = useCallback(async () => {
    setIsLoading(true);
    try {
      const [rekapData, detailData] = await Promise.all([
        absensiService.getRekapAbsensi(
          bulan,
          selectedKelasId || undefined,
          selectedAsrama || undefined,
          selectedMapel !== 'Semua' ? selectedMapel : undefined
        ),
        absensiService.getRekapDetailHarian(
          bulan,
          selectedKelasId || undefined,
          selectedAsrama || undefined,
          selectedMapel !== 'Semua' ? selectedMapel : undefined
        ),
      ]);
      setRekapList(rekapData);
      setDetailList(detailData);
      // Buka semua santri secara default jika hasil sedikit
      const initialExpanded: Record<string, boolean> = {};
      detailData.forEach((s) => {
        initialExpanded[s.santri_id] = true;
      });
      setExpandedSantri(initialExpanded);
    } catch (e) {
      console.error('Gagal memuat rekap absensi:', e);
    } finally {
      setIsLoading(false);
    }
  }, [bulan, selectedKelasId, selectedAsrama, selectedMapel]);

  useEffect(() => {
    loadRekap();
  }, [loadRekap]);

  const toggleExpand = (santriId: string) => {
    setExpandedSantri((prev) => ({
      ...prev,
      [santriId]: !prev[santriId],
    }));
  };

  const handleToggleAll = (expand: boolean) => {
    const updated: Record<string, boolean> = {};
    detailList.forEach((s) => {
      updated[s.santri_id] = expand;
    });
    setExpandedSantri(updated);
  };

  const handleExportCSV = () => {
    const rows: string[][] = [
      ['Nama Santri', 'Kelas', 'Asrama', 'Hari & Tanggal', 'Mata Pelajaran', 'Status Kehadiran', 'Keterangan'],
    ];

    detailList.forEach((s) => {
      s.hari_list.forEach((h) => {
        h.mapel_list.forEach((m) => {
          rows.push([
            `"${s.nama}"`,
            `"${s.kelas_nama}"`,
            `"${s.asrama || '-'}"`,
            `"${h.tanggal_formatted}"`,
            `"${m.mata_pelajaran}"`,
            `"${m.status}"`,
            `"${m.keterangan || ''}"`,
          ]);
        });
      });
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Rekap_Absensi_Mapel_${bulan}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getPersentaseBadge = (pct: number) => {
    if (pct >= 80) return 'success';
    if (pct >= 60) return 'warning';
    return 'danger';
  };

  const filteredDetailList = detailList.filter((s) =>
    s.nama.toLowerCase().includes(searchSantri.toLowerCase())
  );

  const filteredRekapList = rekapList.filter((s) =>
    s.nama.toLowerCase().includes(searchSantri.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Filter Card */}
      <div className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Bulan</label>
            <input
              type="month"
              value={bulan}
              onChange={(e) => setBulan(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Filter Kelas</label>
            <select
              value={selectedKelasId}
              onChange={(e) => {
                setSelectedKelasId(e.target.value);
                setSelectedMapel('Semua');
              }}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            >
              <option value="">Semua Kelas</option>
              {kelasList.map((k) => (
                <option key={k.id} value={k.id}>{k.nama}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Filter Asrama</label>
            <select
              value={selectedAsrama}
              onChange={(e) => setSelectedAsrama(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            >
              <option value="">Semua Asrama</option>
              {asramaList.map((a) => (
                <option key={a.id} value={a.nama}>{a.nama}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Mata Pelajaran</label>
            <select
              value={selectedMapel}
              onChange={(e) => setSelectedMapel(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            >
              <option value="Semua">Semua Mapel (Akumulasi)</option>
              <optgroup label="KBM Pagi (Sekolah)">
                {mapelPagiList.map((m: string) => (
                  <option key={`pagi-${m}`} value={m}>{m}</option>
                ))}
              </optgroup>
              <optgroup label="KBM Siang (Pondok)">
                {mapelSiangList.map((m: string) => (
                  <option key={`siang-${m}`} value={m}>{m}</option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>

        {/* Info Mode Rekap & Search Santri */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama santri (misal: Fauzan)..."
              value={searchSantri}
              onChange={(e) => setSearchSantri(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* View Mode Switcher */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-semibold">
              <button
                onClick={() => setViewMode('detail')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  viewMode === 'detail'
                    ? 'bg-white text-[#435B48] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Rincian Santri & Mapel</span>
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  viewMode === 'table'
                    ? 'bg-white text-[#435B48] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Tabel Ringkasan</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="text-slate-500">
          Menampilkan <span className="font-bold text-[#435B48]">{filteredDetailList.length}</span> santri • Periode: <span className="font-semibold text-slate-700">{bulan}</span>
          {selectedMapel !== 'Semua' && (
            <span className="ml-2 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
              Mapel: {selectedMapel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {viewMode === 'detail' && (
            <>
              <button
                onClick={() => handleToggleAll(true)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
              >
                Buka Semua
              </button>
              <button
                onClick={() => handleToggleAll(false)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
              >
                Tutup Semua
              </button>
            </>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            icon={<Printer className="h-4 w-4" />}
          >
            Cetak
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            icon={<Download className="h-4 w-4" />}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* Konten Rekap */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin h-8 w-8 border-b-2 border-[#435B48] rounded-full" />
        </div>
      ) : filteredDetailList.length === 0 ? (
        <div className="text-center py-16 text-slate-400 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <FileText className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="font-semibold text-sm">Belum ada data rekap presensi</p>
          <p className="text-xs mt-1">
            Belum ada absensi yang diinput pada periode atau kata kunci santri ini
          </p>
        </div>
      ) : viewMode === 'detail' ? (
        /* ================= TAMPILAN 1: RINCIAN PER SANTRI & PER MAPEL (PERSIS CONTOH USER) ================= */
        <div className="space-y-4">
          {filteredDetailList.map((santri) => {
            const isExpanded = expandedSantri[santri.santri_id] ?? true;
            return (
              <div
                key={santri.santri_id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden transition-all"
              >
                {/* Header Santri: Fauzan */}
                <div
                  onClick={() => toggleExpand(santri.santri_id)}
                  className="p-4 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#435B48]/10 text-[#435B48] flex items-center justify-center font-extrabold text-sm border border-[#435B48]/20">
                      {santri.nama.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                          {santri.nama}
                        </h3>
                        <Badge variant={getPersentaseBadge(santri.stats.persentase)}>
                          {santri.stats.persentase}% Hadir
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {santri.kelas_nama}
                        {santri.asrama && santri.asrama !== '-' ? ` • ${santri.asrama}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="flex items-center gap-2 text-xs text-slate-600 font-medium bg-slate-100/80 px-3 py-1.5 rounded-xl border border-slate-200/60">
                      <span className="text-emerald-700 font-bold">{santri.stats.hadir} Hadir</span>
                      <span>•</span>
                      <span className="text-amber-700 font-bold">{santri.stats.sakit} Sakit</span>
                      <span>•</span>
                      <span className="text-sky-700 font-bold">{santri.stats.izin} Izin</span>
                      <span>•</span>
                      <span className="text-rose-700 font-bold">{santri.stats.alpha} Alpha</span>
                    </div>

                    <div className="text-slate-400 hover:text-slate-600 p-1">
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Konten Harian Santri: Hari Senin -> Mapel IPS: Hadir, dll */}
                {isExpanded && (
                  <div className="p-4 space-y-3 bg-white">
                    {santri.hari_list.length === 0 ? (
                      <div className="text-center py-6 text-slate-400 text-xs">
                        Belum ada catatan presensi pada bulan ini
                      </div>
                    ) : (
                      santri.hari_list.map((hari) => (
                        <div
                          key={hari.tanggal}
                          className="border border-slate-200/80 rounded-xl p-3.5 bg-slate-50/40 hover:bg-slate-50 transition-colors"
                        >
                          {/* Label Hari: Hari Senin, 04 November 2024 */}
                          <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-200/70">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-[#435B48]" />
                              <span className="font-bold text-xs text-slate-800">
                                {hari.tanggal_formatted}
                              </span>
                            </div>
                            <span className="text-[11px] font-medium text-slate-500">
                              {hari.mapel_list.length} Pertemuan
                            </span>
                          </div>

                          {/* Detail Setiap Mata Pelajaran & Kehadiran */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            {hari.mapel_list.map((mapelItem, mIdx) => {
                              const cfg = STATUS_CONFIG[mapelItem.status as StatusAbsensi];
                              return (
                                <div
                                  key={mIdx}
                                  className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs hover:border-[#435B48]/40 transition-all"
                                >
                                  <div className="min-w-0 pr-2">
                                    <span className="text-xs font-bold text-slate-800 truncate block">
                                      Mata Pelajaran {mapelItem.mata_pelajaran}
                                    </span>
                                    {mapelItem.keterangan && (
                                      <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                                        {mapelItem.keterangan}
                                      </p>
                                    )}
                                  </div>

                                  <Badge variant={cfg?.badgeVariant || 'neutral'}>
                                    {mapelItem.status}
                                  </Badge>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* ================= TAMPILAN 2: TABEL RINGKASAN PERSENTASE ================= */
        <div className="bg-white rounded-2xl border border-slate-100/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide">
                    Nama Santri
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide">
                    Kelas & Asrama
                  </th>
                  <th className="text-center px-3 py-3 text-xs font-bold text-slate-600 uppercase">
                    Total Sesi
                  </th>
                  <th className="text-center px-3 py-3 text-xs font-bold text-emerald-600 uppercase">
                    Hadir
                  </th>
                  <th className="text-center px-3 py-3 text-xs font-bold text-amber-600 uppercase">
                    Sakit
                  </th>
                  <th className="text-center px-3 py-3 text-xs font-bold text-sky-600 uppercase">
                    Izin
                  </th>
                  <th className="text-center px-3 py-3 text-xs font-bold text-rose-600 uppercase">
                    Alpha
                  </th>
                  <th className="text-center px-3 py-3 text-xs font-bold text-slate-500 uppercase">
                    % Hadir
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredRekapList.map((r) => (
                  <tr key={r.santri_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 text-sm">{r.nama}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-slate-600">{r.kelas_nama}</p>
                      {r.asrama && r.asrama !== '-' && (
                        <p className="text-xs text-slate-400">{r.asrama}</p>
                      )}
                    </td>
                    <td className="text-center px-3 py-3">
                      <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-xs">
                        {r.total} Sesi
                      </span>
                    </td>
                    <td className="text-center px-3 py-3">
                      <span className="font-bold text-emerald-600">{r.hadir}</span>
                    </td>
                    <td className="text-center px-3 py-3">
                      <span className="font-bold text-amber-600">{r.sakit}</span>
                    </td>
                    <td className="text-center px-3 py-3">
                      <span className="font-bold text-sky-600">{r.izin}</span>
                    </td>
                    <td className="text-center px-3 py-3">
                      <span className="font-bold text-rose-600">{r.alpha}</span>
                    </td>
                    <td className="text-center px-3 py-3">
                      <Badge variant={getPersentaseBadge(r.persentase_kehadiran)}>
                        {r.persentase_kehadiran}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Tab 3: Riwayat per Santri (dengan Filter Kelas & Asrama) ---
interface RiwayatTabProps {
  allSantri: Santri[];
  kelasList: Kelas[];
  asramaList: Asrama[];
}

const RiwayatTab: React.FC<RiwayatTabProps> = ({ allSantri, kelasList, asramaList }) => {
  const [search, setSearch] = useState('');
  const [filterKelasId, setFilterKelasId] = useState('');
  const [filterAsrama, setFilterAsrama] = useState('');
  const [selectedSantriId, setSelectedSantriId] = useState('');
  const [bulan, setBulan] = useState(getThisMonthString());
  const [absensiList, setAbsensiList] = useState<Absensi[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const filteredSantri = allSantri.filter((s) => {
    const matchesSearch = s.nama.toLowerCase().includes(search.toLowerCase());
    const matchesKelas = !filterKelasId || s.kelas_id === filterKelasId;
    const matchesAsrama = !filterAsrama || s.asrama === filterAsrama;
    return matchesSearch && matchesKelas && matchesAsrama;
  });

  const loadRiwayat = useCallback(async () => {
    if (!selectedSantriId) return;
    setIsLoading(true);
    try {
      const data = await absensiService.getAbsensiSantri(selectedSantriId, bulan);
      setAbsensiList(data);
    } catch (e) {
      console.error('Gagal memuat riwayat:', e);
    } finally {
      setIsLoading(false);
    }
  }, [selectedSantriId, bulan]);

  useEffect(() => {
    loadRiwayat();
  }, [loadRiwayat]);

  // Build absensi map keyed by day
  const absensiByDay: Record<number, Absensi> = {};
  absensiList.forEach((a) => {
    const day = parseInt(a.tanggal.split('-')[2]);
    absensiByDay[day] = a;
  });

  const daysInMonth = getDaysInMonth(bulan);
  const firstDay = getFirstDayOfMonth(bulan);
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  const getStatusColor = (status?: string) => {
    if (!status) return '';
    if (status === 'Hadir') return 'bg-emerald-100 text-emerald-700';
    if (status === 'Sakit') return 'bg-amber-100 text-amber-700';
    if (status === 'Izin') return 'bg-sky-100 text-sky-700';
    if (status === 'Alpha') return 'bg-rose-100 text-rose-700';
    return '';
  };

  return (
    <div className="space-y-5">
      {/* Filter */}
      <div className="p-4 space-y-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Filter Kelas</label>
            <select
              value={filterKelasId}
              onChange={(e) => setFilterKelasId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            >
              <option value="">Semua Kelas</option>
              {kelasList.map((k) => (
                <option key={k.id} value={k.id}>{k.nama}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Filter Asrama</label>
            <select
              value={filterAsrama}
              onChange={(e) => setFilterAsrama(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            >
              <option value="">Semua Asrama</option>
              {asramaList.map((a) => (
                <option key={a.id} value={a.nama}>{a.nama}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Cari Santri</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Ketik nama santri..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 border border-slate-200 rounded-xl py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Bulan</label>
            <input
              type="month"
              value={bulan}
              onChange={(e) => setBulan(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>
        </div>

        {/* List Hasil Pencarian Santri */}
        <div className="border border-slate-100 rounded-xl p-2 bg-slate-50/50 max-h-48 overflow-y-auto">
          <p className="text-[11px] font-semibold text-slate-400 mb-1.5 px-1">
            Pilih Santri ({filteredSantri.length} ditemukan):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {filteredSantri.map((s) => {
              const isSelected = selectedSantriId === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setSelectedSantriId(s.id)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all text-left flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#435B48] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{s.nama}</span>
                  <span className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>
                    ({s.kelas?.nama || '-'})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {selectedSantriId && (
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              Santri dipilih: <span className="font-bold text-[#435B48]">{allSantri.find((s) => s.id === selectedSantriId)?.nama || '-'}</span>
            </p>
            <span className="text-xs text-slate-400">
              Asrama: {allSantri.find((s) => s.id === selectedSantriId)?.asrama || '-'}
            </span>
          </div>
        )}
      </div>

      {!selectedSantriId ? (
        <div className="text-center py-16 text-slate-400">
          <Search className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="font-semibold text-sm">Pilih santri terlebih dahulu</p>
          <p className="text-xs mt-1">Pilih santri dari daftar di atas untuk melihat kalender kehadiran</p>
        </div>
      ) : isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin h-8 w-8 border-b-2 border-[#435B48] rounded-full" />
        </div>
      ) : (
        <>
          {/* Mini Calendar */}
          <div className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 mb-3">Kalender Kehadiran Santri</h3>
            <div className="grid grid-cols-7 gap-1">
              {dayNames.map((d) => (
                <div key={d} className="text-center text-xs font-bold text-slate-400 py-1">{d}</div>
              ))}
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const absensi = absensiByDay[day];
                return (
                  <div
                    key={day}
                    className={`text-center text-xs py-1.5 rounded-lg font-semibold transition-colors ${
                      absensi ? getStatusColor(absensi.status) : 'text-slate-300'
                    }`}
                    title={absensi ? `${absensi.status}${absensi.keterangan ? ': ' + absensi.keterangan : ''}` : ''}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
            {/* Legend */}
            <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-slate-100">
              {(Object.keys(STATUS_CONFIG) as StatusAbsensi[]).map((s) => (
                <div key={s} className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className={`inline-block w-3 h-3 rounded-full ${getStatusColor(s)}`} />
                  {s}
                </div>
              ))}
            </div>
          </div>

          {/* Daftar Riwayat */}
          <div className="bg-white rounded-2xl border border-slate-100/80 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100">
              <p className="text-sm font-bold text-slate-700">Detail Riwayat Absensi</p>
            </div>
            {absensiList.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <ClipboardList className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm font-semibold">Belum ada catatan absensi</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {absensiList.map((a) => {
                  const cfg = STATUS_CONFIG[a.status as StatusAbsensi];
                  return (
                    <div key={a.id} className="flex items-center justify-between px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{formatTanggalIndo(a.tanggal)}</p>
                        {a.keterangan && <p className="text-xs text-slate-400 mt-0.5">{a.keterangan}</p>}
                      </div>
                      <Badge variant={cfg?.badgeVariant || 'neutral'}>
                        {a.status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

// --- Main Page ---
export const AbsensiPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('harian');
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [asramaList, setAsramaList] = useState<Asrama[]>([]);
  const [allSantri, setAllSantri] = useState<Santri[]>([]);
  const [isLoadingMaster, setIsLoadingMaster] = useState(true);

  useEffect(() => {
    const loadMaster = async () => {
      setIsLoadingMaster(true);
      try {
        const [kelas, asrama, santri] = await Promise.all([
          masterService.getKelasList(),
          masterService.getAsramaList(),
          santriService.getAllSantri(),
        ]);
        setKelasList(kelas);
        setAsramaList(asrama);
        setAllSantri(santri);
      } catch (e) {
        console.error('Gagal memuat data master:', e);
      } finally {
        setIsLoadingMaster(false);
      }
    };
    loadMaster();
  }, []);

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'harian', label: 'Absensi Harian', icon: <ClipboardList className="h-4 w-4" /> },
    { id: 'rekap', label: 'Rekap Absensi', icon: <FileText className="h-4 w-4" /> },
    { id: 'riwayat', label: 'Riwayat Santri', icon: <Search className="h-4 w-4" /> },
  ];

  if (isLoadingMaster) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin h-10 w-10 border-b-2 border-[#435B48] rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Absensi Santri</h1>
        <p className="text-xs text-slate-500 mt-0.5">Kelola kehadiran santri harian & rekap (Per Kelas & Per Asrama)</p>
      </div>

      {/* Tab Dropdown Selector */}
      <div>
        <TabDropdown
          options={tabs}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as TabType)}
          label="Pilih Menu Absensi"
        />
      </div>

      {/* Tab Content */}
      {activeTab === 'harian' && (
        <AbsensiHarianTab kelasList={kelasList} asramaList={asramaList} userId={user?.id || ''} />
      )}
      {activeTab === 'rekap' && <RekapTab kelasList={kelasList} asramaList={asramaList} />}
      {activeTab === 'riwayat' && (
        <RiwayatTab allSantri={allSantri} kelasList={kelasList} asramaList={asramaList} />
      )}
    </div>
  );
};
