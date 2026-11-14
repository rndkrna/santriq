import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Search,
  Filter,
  User,
  Trash2,
  Clock,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { pelanggaranService } from '../../services/pelanggaranService';
import { santriService } from '../../services/santriService';
import { masterService } from '../../services/masterService';
import {
  PelanggaranSantri,
  Santri,
  Kelas,
  TingkatPelanggaran,
  StatusPelanggaran,
} from '../../types/database.types';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

// Template rekomendasi pelanggaran cepat untuk kemudahan Wali Kelas
const PRESET_PELANGGARAN = [
  {
    judul: 'Terlambat Shalat Berjamaah',
    kategori: 'Ibadah & Halaqoh',
    tingkat: 'Ringan' as TingkatPelanggaran,
    poin: 5,
    hukuman: 'Teguran lisan & dzikir di masjid sampai selesai',
  },
  {
    judul: 'Tidak Masuk KBM / Terlambat Kelas',
    kategori: 'Akademik & KBM',
    tingkat: 'Ringan' as TingkatPelanggaran,
    poin: 10,
    hukuman: 'Merangkum materi yang tertinggal & tugas tambahan',
  },
  {
    judul: 'Pakaian Tidak Sesuai Syariat / Tidak Rapi',
    kategori: 'Tata Tertib',
    tingkat: 'Ringan' as TingkatPelanggaran,
    poin: 5,
    hukuman: 'Teguran adab & merapikan pakaian',
  },
  {
    judul: 'Membawa HP / Gadget Tanpa Izin',
    kategori: 'Tata Tertib Asrama',
    tingkat: 'Sedang' as TingkatPelanggaran,
    poin: 25,
    hukuman: 'Penyitaan HP selama 2 pekan & tilawah 1 juz',
  },
  {
    judul: 'Keluar Lingkungan Pondok Tanpa Surat Izin',
    kategori: 'Keamanan Pondok',
    tingkat: 'Sedang' as TingkatPelanggaran,
    poin: 30,
    hukuman: 'Piket kebersihan masjid 3 hari & hafalan surat pendek',
  },
  {
    judul: 'Merokok / Vape di Lingkungan Pesantren',
    kategori: 'Kedisiplinan Berat',
    tingkat: 'Berat' as TingkatPelanggaran,
    poin: 50,
    hukuman: 'Panggilan wali santri & surat peringatan tertulis (SP 1)',
  },
  {
    judul: 'Perkelahian / Tindakan Kekerasan Fisik',
    kategori: 'Akhlak & Keamanan',
    tingkat: 'Berat' as TingkatPelanggaran,
    poin: 75,
    hukuman: 'Sidang dewan guru, skorsing pembinaan & pemanggilan wali santri',
  },
];

export const PelanggaranPage: React.FC = () => {
  const { user, role } = useAuth();
  const { alert, confirm, toast } = useDialog();

  const [pelanggaranList, setPelanggaranList] = useState<PelanggaranSantri[]>([]);
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [tingkatFilter, setTingkatFilter] = useState<string>('Semua');
  const [statusFilter, setStatusFilter] = useState<string>('Semua');
  const [kelasFilter, setKelasFilter] = useState<string>('Semua');
  const [isLoading, setIsLoading] = useState(true);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formSantriId, setFormSantriId] = useState('');
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [formJudul, setFormJudul] = useState('');
  const [formKategori, setFormKategori] = useState('Kedisiplinan');
  const [formTingkat, setFormTingkat] = useState<TingkatPelanggaran>('Ringan');
  const [formPoin, setFormPoin] = useState(5);
  const [formHukuman, setFormHukuman] = useState('');
  const [formKeterangan, setFormKeterangan] = useState('');
  const [formStatus, setFormStatus] = useState<StatusPelanggaran>('Dalam Pembinaan');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, [user, role]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [pData, sData, kList] = await Promise.all([
        pelanggaranService.getPelanggaranList({
          role: role || undefined,
          currentUserId: user?.id,
        }),
        santriService.getAllSantri(role || undefined, user?.id),
        masterService.getKelasList(),
      ]);

      setPelanggaranList(pData);
      setSantriList(sData);
      setKelasList(kList);
    } catch (e: any) {
      console.error('Failed to load pelanggaran data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyPreset = (preset: typeof PRESET_PELANGGARAN[0]) => {
    setFormJudul(preset.judul);
    setFormKategori(preset.kategori);
    setFormTingkat(preset.tingkat);
    setFormPoin(preset.poin);
    setFormHukuman(preset.hukuman);
  };

  const handleTingkatChange = (val: TingkatPelanggaran) => {
    setFormTingkat(val);
    if (val === 'Ringan') setFormPoin(5);
    else if (val === 'Sedang') setFormPoin(20);
    else if (val === 'Berat') setFormPoin(50);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSantriId) {
      alert({
        title: 'Santri Belum Dipilih',
        message: 'Silakan pilih santri yang melakukan pelanggaran.',
        type: 'warning',
      });
      return;
    }
    if (!formJudul.trim()) {
      alert({
        title: 'Nama Pelanggaran Kosong',
        message: 'Silakan isi jenis atau nama pelanggaran.',
        type: 'warning',
      });
      return;
    }

    const selectedSantriObj = santriList.find((s) => s.id === formSantriId);

    try {
      setIsSubmitting(true);
      await pelanggaranService.createPelanggaran({
        santriId: formSantriId,
        tanggal: formTanggal,
        judul_pelanggaran: formJudul,
        kategori: formKategori,
        tingkat: formTingkat,
        poin: Number(formPoin),
        hukuman: formHukuman,
        keterangan: formKeterangan,
        status: formStatus,
        dicatatOleh: user?.id,
        santriData: selectedSantriObj
          ? {
              id: selectedSantriObj.id,
              nama: selectedSantriObj.nama,
              asrama: selectedSantriObj.asrama,
              kelas: selectedSantriObj.kelas,
            }
          : undefined,
        pencatatName: user?.name,
      });

      toast('Catatan pelanggaran santri berhasil disimpan!', 'success');
      setIsModalOpen(false);
      resetForm();
      await loadData();
    } catch (err: any) {
      alert({
        title: 'Gagal Menyimpan Pelanggaran',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormSantriId('');
    setFormTanggal(new Date().toISOString().split('T')[0]);
    setFormJudul('');
    setFormKategori('Kedisiplinan');
    setFormTingkat('Ringan');
    setFormPoin(5);
    setFormHukuman('');
    setFormKeterangan('');
    setFormStatus('Dalam Pembinaan');
  };

  const handleToggleStatus = async (item: PelanggaranSantri) => {
    const nextStatus: StatusPelanggaran =
      item.status === 'Dalam Pembinaan' ? 'Selesai' : 'Dalam Pembinaan';

    try {
      await pelanggaranService.updateStatusPelanggaran(item.id, nextStatus);
      setPelanggaranList((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, status: nextStatus } : p))
      );
      toast(`Status pembinaan diubah menjadi: ${nextStatus}`, 'info');
    } catch (err: any) {
      alert({
        title: 'Gagal Mengubah Status',
        message: err.message,
        type: 'error',
      });
    }
  };

  const handleDelete = async (item: PelanggaranSantri) => {
    const confirmed = await confirm({
      title: 'Hapus Catatan Pelanggaran',
      message: `Apakah Anda yakin ingin menghapus catatan pelanggaran "${item.judul_pelanggaran}" untuk santri ${item.santri?.nama || 'ini'}?`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });

    if (confirmed) {
      try {
        await pelanggaranService.deletePelanggaran(item.id);
        setPelanggaranList((prev) => prev.filter((p) => p.id !== item.id));
        toast('Catatan pelanggaran telah dihapus.', 'success');
      } catch (err: any) {
        alert({
          title: 'Gagal Menghapus',
          message: err.message,
          type: 'error',
        });
      }
    }
  };

  // Filter Data
  const filteredList = pelanggaranList.filter((p) => {
    const matchesTingkat = tingkatFilter === 'Semua' || p.tingkat === tingkatFilter;
    const matchesStatus = statusFilter === 'Semua' || p.status === statusFilter;
    const matchesKelas =
      kelasFilter === 'Semua' ||
      p.santri?.kelas?.nama === kelasFilter ||
      p.santri?.kelas?.id === kelasFilter;
    const matchesSearch =
      (p.santri?.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.judul_pelanggaran || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.kategori || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.hukuman || '').toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTingkat && matchesStatus && matchesKelas && matchesSearch;
  });

  // Metrik Ringkasan
  const totalPelanggaran = pelanggaranList.length;
  const countRingan = pelanggaranList.filter((p) => p.tingkat === 'Ringan').length;
  const countSedang = pelanggaranList.filter((p) => p.tingkat === 'Sedang').length;
  const countBerat = pelanggaranList.filter((p) => p.tingkat === 'Berat').length;
  const countDalamPembinaan = pelanggaranList.filter((p) => p.status === 'Dalam Pembinaan').length;

  const getTingkatBadge = (tingkat: TingkatPelanggaran) => {
    if (tingkat === 'Ringan') return <Badge variant="warning">🟡 Ringan</Badge>;
    if (tingkat === 'Sedang') return <Badge variant="info">🟠 Sedang</Badge>;
    return <Badge variant="danger">🔴 Berat</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Pelanggaran</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Catat dan pantau pembinaan pelanggaran santri oleh Wali Kelas & Pengurus Pondok
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="fixed bottom-6 right-6 z-30 h-12 w-12 rounded-full bg-[#E67E22] text-white shadow-lg shadow-[#E67E22]/30 flex items-center justify-center hover:bg-[#cf6d1a] transition-colors md:static md:h-auto md:w-auto md:rounded-xl md:px-4 md:py-2.5 md:shadow-none md:text-sm md:font-semibold md:gap-2"
        >
          <Plus className="h-5 w-5 md:h-4 md:w-4" />
          <span className="hidden md:inline">Catat Pelanggaran</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Total Kasus</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{totalPelanggaran}</p>
          <span className="text-[11px] text-slate-400">Seluruh catatan</span>
        </div>

        <div className="p-3.5 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <p className="text-xs font-semibold text-amber-700">Pelanggaran Ringan</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{countRingan}</p>
          <span className="text-[11px] text-slate-400">5-10 Poin</span>
        </div>

        <div className="p-3.5 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <p className="text-xs font-semibold text-orange-700">Pelanggaran Sedang</p>
          <p className="text-2xl font-bold text-orange-600 mt-1">{countSedang}</p>
          <span className="text-[11px] text-slate-400">15-30 Poin</span>
        </div>

        <div className="p-3.5 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <p className="text-xs font-semibold text-rose-700">Pelanggaran Berat</p>
          <p className="text-2xl font-bold text-rose-600 mt-1">{countBerat}</p>
          <span className="text-[11px] text-slate-400">50+ Poin</span>
        </div>

        <div className="p-3.5 bg-white rounded-2xl border border-slate-100/80 shadow-sm col-span-2 sm:col-span-1">
          <p className="text-xs font-semibold text-emerald-700">Dalam Pembinaan</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{countDalamPembinaan}</p>
          <span className="text-[11px] text-slate-400">Perlu dipantau</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 space-y-3 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari santri, pelanggaran, sanksi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>

          <div>
            <select
              value={tingkatFilter}
              onChange={(e) => setTingkatFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            >
              <option value="Semua">Semua Tingkat Pelanggaran</option>
              <option value="Ringan">🟡 Ringan</option>
              <option value="Sedang">🟠 Sedang</option>
              <option value="Berat">🔴 Berat</option>
            </select>
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            >
              <option value="Semua">Semua Status Pembinaan</option>
              <option value="Dalam Pembinaan">⏳ Dalam Pembinaan</option>
              <option value="Selesai">✅ Selesai</option>
            </select>
          </div>

          <div>
            <select
              value={kelasFilter}
              onChange={(e) => setKelasFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            >
              <option value="Semua">Semua Kelas</option>
              {kelasList.map((k) => (
                <option key={k.id} value={k.nama}>
                  {k.nama}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* List / Table of Pelanggaran */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin h-8 w-8 border-b-2 border-[#435B48] rounded-full" />
          </div>
        ) : filteredList.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <ShieldAlert className="h-10 w-10 mx-auto mb-3 opacity-30 text-rose-600" />
            <p className="font-semibold text-sm">Belum ada catatan pelanggaran</p>
            <p className="text-xs mt-1">
              {searchQuery || tingkatFilter !== 'Semua' || statusFilter !== 'Semua'
                ? 'Tidak ada data yang cocok dengan filter yang dipilih'
                : 'Alhamdulillah, kedisiplinan santri saat ini dalam keadaan sangat baik'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredList.map((item) => (
              <div
                key={item.id}
                className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm hover:border-[#435B48]/30 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Santri & Info Pelanggaran */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-800 text-sm sm:text-base">
                      {item.santri?.nama || 'Santri'}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium border border-slate-200">
                      🏫 {item.santri?.kelas?.nama || '-'}
                    </span>
                    {item.santri?.asrama && item.santri.asrama !== '-' && (
                      <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium border border-slate-200">
                        🏠 {item.santri.asrama}
                      </span>
                    )}
                    {getTingkatBadge(item.tingkat)}
                    <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                      +{item.poin} Poin Sanksi
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-700 font-semibold">
                    <span className="text-[#435B48] font-bold">[{item.kategori || 'Kedisiplinan'}]</span>
                    <span>{item.judul_pelanggaran}</span>
                  </div>

                  {item.keterangan && (
                    <p className="text-xs text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
                      Kronologi: {item.keterangan}
                    </p>
                  )}

                  {item.hukuman && (
                    <div className="flex items-start gap-1.5 text-xs text-slate-700">
                      <span className="font-bold text-emerald-800 shrink-0">Bentuk Pembinaan:</span>
                      <span className="font-medium text-slate-600">{item.hukuman}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(item.tanggal)}
                    </span>
                    {item.pencatat?.name && (
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        Dicatat oleh: {item.pencatat.name}
                      </span>
                    )}
                  </div>
                </div>

                {/* Status Pembinaan & Actions */}
                <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0">
                  <button
                    onClick={() => handleToggleStatus(item)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      item.status === 'Selesai'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                    }`}
                    title="Klik untuk mengubah status pembinaan"
                  >
                    {item.status === 'Selesai' ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Sanksi Selesai</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5" />
                        <span>Dalam Pembinaan</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDelete(item)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Hapus Catatan"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Input Pelanggaran */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Input Catatan Pelanggaran Santri"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Pilih Santri */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Santri <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={formSantriId}
              onChange={(e) => setFormSantriId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            >
              <option value="">-- Pilih Santri --</option>
              {santriList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} ({s.kelas?.nama || 'Tanpa Kelas'}) {s.asrama ? `• ${s.asrama}` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Preset Buttons */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-[#E67E22]" /> Rekomendasi Pelanggaran Cepat
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-100">
              {PRESET_PELANGGARAN.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-left font-medium transition-all"
                >
                  {preset.judul} ({preset.tingkat})
                </button>
              ))}
            </div>
          </div>

          {/* Tanggal & Tingkat */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Kejadian <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={formTanggal}
                onChange={(e) => setFormTanggal(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tingkat Pelanggaran <span className="text-rose-500">*</span>
              </label>
              <select
                value={formTingkat}
                onChange={(e) => handleTingkatChange(e.target.value as TingkatPelanggaran)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              >
                <option value="Ringan">🟡 Ringan (5 Poin)</option>
                <option value="Sedang">🟠 Sedang (20 Poin)</option>
                <option value="Berat">🔴 Berat (50 Poin)</option>
              </select>
            </div>
          </div>

          {/* Judul Pelanggaran & Poin */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Pelanggaran <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Terlambat Shalat Berjamaah Subuh"
                value={formJudul}
                onChange={(e) => setFormJudul(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Poin Sanksi
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={formPoin}
                onChange={(e) => setFormPoin(Number(e.target.value))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              />
            </div>
          </div>

          {/* Kategori */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Kategori Pelanggaran
            </label>
            <input
              type="text"
              placeholder="Contoh: Ibadah, Tata Tertib Asrama, Akademik, dll"
              value={formKategori}
              onChange={(e) => setFormKategori(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>

          {/* Tindakan Pembinaan / Hukuman Mendidik */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Bentuk Pembinaan / Sanksi Mendidik
            </label>
            <input
              type="text"
              placeholder="Contoh: Hafalan Juz Amma / Membersihkan Masjid / Teguran Lisan"
              value={formHukuman}
              onChange={(e) => setFormHukuman(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>

          {/* Kronologi */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Kronologi / Keterangan Tambahan (Opsional)
            </label>
            <textarea
              rows={2}
              placeholder="Catatan detail saat pelanggaran terjadi..."
              value={formKeterangan}
              onChange={(e) => setFormKeterangan(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Status Pembinaan
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormStatus('Dalam Pembinaan')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                  formStatus === 'Dalam Pembinaan'
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                ⏳ Dalam Pembinaan
              </button>
              <button
                type="button"
                onClick={() => setFormStatus('Selesai')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                  formStatus === 'Selesai'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                ✅ Selesai Dijalankan
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              className="bg-[#435B48] hover:bg-[#344838] text-white"
              isLoading={isSubmitting}
            >
              Simpan Pelanggaran
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

