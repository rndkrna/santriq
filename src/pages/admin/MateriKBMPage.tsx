import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Calendar,
  Clock,
  Search,
  Filter,
  CheckCircle2,
  Bookmark,
  FileText,
  Trash2,
  Sparkles,
  Link as LinkIcon,
  User,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { materiService } from '../../services/materiService';
import { masterService } from '../../services/masterService';
import { MateriKBM, Kelas } from '../../types/database.types';
import { getMapelByKelas } from '../../constants/kurikulumData';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

// Rekomendasi jam pelajaran KBM
const PRESET_JAM = [
  'Jam 1-2 (07:30 - 09:00 WIB)',
  'Jam 3-4 (09:15 - 10:45 WIB)',
  'Jam 5-6 (11:00 - 12:30 WIB)',
  'Sesi Siang 1 (13:30 - 15:00 WIB)',
  'Sesi Siang 2 (16:00 - 17:30 WIB)',
  'Sesi Malam / Ba\'da Maghrib (18:30 - 19:30 WIB)',
];

export const MateriKBMPage: React.FC = () => {
  const { user, role } = useAuth();
  const { alert, confirm, toast } = useDialog();

  const isGuru = role === 'guru';
  const [materiList, setMateriList] = useState<MateriKBM[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState<'Semua' | 'KBM Pagi' | 'KBM Siang'>('Semua');
  const [kelasFilter, setKelasFilter] = useState('Semua');
  const [bulanFilter, setBulanFilter] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

  // Modal Input State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [formJam, setFormJam] = useState(PRESET_JAM[0]);
  const [formKategori, setFormKategori] = useState<'KBM Pagi' | 'KBM Siang'>('KBM Pagi');
  const [formKelasId, setFormKelasId] = useState('');
  const [formMapel, setFormMapel] = useState('');
  const [formJudul, setFormJudul] = useState('');
  const [formRingkasan, setFormRingkasan] = useState('');
  const [formTugas, setFormTugas] = useState('');
  const [formStatus, setFormStatus] = useState<'Selesai' | 'Berlanjut'>('Selesai');
  const [formFileUrl, setFormFileUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadMasterData();
  }, []);

  useEffect(() => {
    loadMateriData();
  }, [kategoriFilter, kelasFilter, bulanFilter, user]);

  const loadMasterData = async () => {
    try {
      const kList = await masterService.getKelasList();
      setKelasList(kList);
      if (kList.length > 0 && !formKelasId) {
        setFormKelasId(kList[0].id);
      }
    } catch (e) {
      console.error('Failed to load master kelas:', e);
    }
  };

  const loadMateriData = async () => {
    try {
      setIsLoading(true);
      const data = await materiService.getMateriList({
        kategori: kategoriFilter,
        kelasId: kelasFilter,
        bulan: bulanFilter,
      });
      setMateriList(data);
    } catch (e) {
      console.error('Failed to load materi KBM list:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Dapatkan daftar mapel berdasarkan kelas yang sedang dipilih di form
  const selectedKelasObj = kelasList.find((k) => k.id === formKelasId);
  const availableMapelList = getMapelByKelas(selectedKelasObj?.nama || 'Kelas 7 A', formKategori);

  // Set default mapel jika mapel kosong atau tidak ada di list
  useEffect(() => {
    if (availableMapelList.length > 0 && (!formMapel || !availableMapelList.includes(formMapel))) {
      setFormMapel(availableMapelList[0]);
    }
  }, [formKelasId, formKategori, availableMapelList]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formKelasId) {
      alert({
        title: 'Kelas Belum Dipilih',
        message: 'Silakan pilih ruang kelas yang diajar.',
        type: 'warning',
      });
      return;
    }
    if (!formJudul.trim() || !formRingkasan.trim()) {
      alert({
        title: 'Materi Belum Lengkap',
        message: 'Silakan isi judul topik bab dan ringkasan materi yang diajarkan.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      await materiService.createMateri({
        tanggal: formTanggal,
        jam_ke: formJam,
        kategori: formKategori,
        kelas_id: formKelasId,
        mata_pelajaran: formMapel,
        judul_materi: formJudul,
        ringkasan_materi: formRingkasan,
        tugas_santri: formTugas,
        status_pembelajaran: formStatus,
        file_url: formFileUrl,
        guru_id: user?.id,
        kelasData: selectedKelasObj ? { id: selectedKelasObj.id, nama: selectedKelasObj.nama } : undefined,
        guruName: user?.name,
      });

      toast('Jurnal materi pembelajaran KBM berhasil disimpan!', 'success');
      setIsModalOpen(false);
      resetForm();
      await loadMateriData();
    } catch (err: any) {
      alert({
        title: 'Gagal Menyimpan Jurnal KBM',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormTanggal(new Date().toISOString().split('T')[0]);
    setFormJam(PRESET_JAM[0]);
    setFormJudul('');
    setFormRingkasan('');
    setFormTugas('');
    setFormStatus('Selesai');
    setFormFileUrl('');
  };

  const handleDelete = async (item: MateriKBM) => {
    const confirmed = await confirm({
      title: 'Hapus Jurnal KBM',
      message: `Hapus catatan materi "${item.judul_materi}" (${item.mata_pelajaran})?`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });

    if (confirmed) {
      try {
        await materiService.deleteMateri(item.id);
        setMateriList((prev) => prev.filter((m) => m.id !== item.id));
        toast('Jurnal materi telah dihapus.', 'success');
      } catch (err: any) {
        alert({
          title: 'Gagal Menghapus',
          message: err.message,
          type: 'error',
        });
      }
    }
  };

  // Filter Search
  const filteredList = materiList.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (m.judul_materi || '').toLowerCase().includes(q) ||
      (m.mata_pelajaran || '').toLowerCase().includes(q) ||
      (m.ringkasan_materi || '').toLowerCase().includes(q) ||
      (m.kelas?.nama || '').toLowerCase().includes(q) ||
      (m.guru?.name || '').toLowerCase().includes(q)
    );
  });

  // Metrik Statistik
  const countPagi = materiList.filter((m) => m.kategori === 'KBM Pagi').length;
  const countSiang = materiList.filter((m) => m.kategori === 'KBM Siang').length;
  const countTuntas = materiList.filter((m) => m.status_pembelajaran === 'Selesai').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Jurnal Materi KBM</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Catat topik bahasan, materi yang diajarkan, dan tugas santri pada setiap pertemuan kelas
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
          <span className="hidden md:inline">Input Jurnal Materi</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Total Pertemuan</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{materiList.length}</p>
          <span className="text-[11px] text-slate-400">Jurnal KBM terdata</span>
        </div>

        <div className="p-3.5 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <p className="text-xs font-semibold text-sky-700 flex items-center gap-1">
            <Sun className="h-3.5 w-3.5 text-sky-600" /> KBM Pagi (Sekolah)
          </p>
          <p className="text-2xl font-bold text-sky-600 mt-1">{countPagi}</p>
          <span className="text-[11px] text-slate-400">Materi umum</span>
        </div>

        <div className="p-3.5 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
            <Moon className="h-3.5 w-3.5 text-emerald-600" /> KBM Siang (Pondok)
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{countSiang}</p>
          <span className="text-[11px] text-slate-400">Kitab & diniyah</span>
        </div>

        <div className="p-3.5 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <p className="text-xs font-semibold text-teal-700">Materi Tuntas</p>
          <p className="text-2xl font-bold text-teal-600 mt-1">{countTuntas}</p>
          <span className="text-[11px] text-slate-400">Tersampaikan tuntas</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 space-y-3 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari topik, mapel, guru..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>

          <div>
            <select
              value={kategoriFilter}
              onChange={(e) => setKategoriFilter(e.target.value as any)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            >
              <option value="Semua">Semua Kategori KBM</option>
              <option value="KBM Pagi">☀️ KBM Pagi (Sekolah Umum)</option>
              <option value="KBM Siang">🌙 KBM Siang (Pondok / Diniyah)</option>
            </select>
          </div>

          <div>
            <select
              value={kelasFilter}
              onChange={(e) => setKelasFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            >
              <option value="Semua">Semua Ruang Kelas</option>
              {kelasList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <input
              type="month"
              value={bulanFilter}
              onChange={(e) => setBulanFilter(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>
        </div>
      </div>

      {/* List Card Jurnal Materi */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin h-8 w-8 border-b-2 border-[#435B48] rounded-full" />
        </div>
      ) : filteredList.length === 0 ? (
        <div className="text-center py-16 text-slate-400 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-30 text-[#435B48]" />
          <p className="font-semibold text-sm">Belum ada jurnal materi KBM</p>
          <p className="text-xs mt-1">
            Klik tombol "Input Jurnal Materi" di atas untuk mencatat pokok bahasan yang diajarkan
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredList.map((item) => (
            <div
              key={item.id}
              className="p-5 bg-white rounded-2xl border border-slate-100/80 shadow-sm hover:border-[#435B48]/30 transition-all space-y-3"
            >
              {/* Header Materi */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 ${
                      item.kategori === 'KBM Pagi'
                        ? 'bg-sky-50 text-sky-700 border border-sky-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {item.kategori === 'KBM Pagi' ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
                    {item.kategori}
                  </span>

                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#435B48]/10 text-[#435B48] border border-[#435B48]/20">
                    📚 {item.mata_pelajaran}
                  </span>

                  <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                    🏫 {item.kelas?.nama || 'Kelas'}
                  </span>

                  {item.status_pembelajaran === 'Selesai' ? (
                    <Badge variant="success">✅ Tuntas</Badge>
                  ) : (
                    <Badge variant="warning">⏳ Berlanjut</Badge>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 self-end sm:self-center">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {formatDate(item.tanggal)}
                  </span>
                  {item.jam_ke && (
                    <span className="flex items-center gap-1 text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {item.jam_ke}
                    </span>
                  )}
                  <button
                    onClick={() => handleDelete(item)}
                    className="p-1 text-slate-300 hover:text-rose-600 transition-colors"
                    title="Hapus Jurnal"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Judul Bab / Topik Materi */}
              <div>
                <h3 className="text-base font-bold text-slate-800 tracking-tight">
                  {item.judul_materi}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed whitespace-pre-line bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                  {item.ringkasan_materi}
                </p>
              </div>

              {/* Tugas Santri & Footer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                {item.tugas_santri ? (
                  <div className="flex items-start gap-1.5 text-amber-800 bg-amber-50/80 px-2.5 py-1.5 rounded-lg border border-amber-200/70">
                    <Bookmark className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
                    <span><b>Tugas / Latihan:</b> {item.tugas_santri}</span>
                  </div>
                ) : (
                  <span className="text-slate-400 italic">Tidak ada tugas/PR tambahan</span>
                )}

                <div className="flex items-center gap-3 self-end sm:self-center text-slate-400">
                  {item.file_url && (
                    <a
                      href={item.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-600 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <LinkIcon className="h-3 w-3" /> Modul Materi
                    </a>
                  )}
                  {item.guru?.name && (
                    <span className="flex items-center gap-1 text-slate-500 font-medium">
                      <User className="h-3 w-3" /> Guru: {item.guru.name}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Input Jurnal Materi KBM */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Input Jurnal Materi KBM (Agenda Mengajar)"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Pilihan Kategori KBM */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kategori KBM <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormKategori('KBM Pagi')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                  formKategori === 'KBM Pagi'
                    ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Sun className="h-4 w-4" /> KBM Pagi (Sekolah Umum)
              </button>
              <button
                type="button"
                onClick={() => setFormKategori('KBM Siang')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                  formKategori === 'KBM Siang'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Moon className="h-4 w-4" /> KBM Siang (Pondok / Diniyah)
              </button>
            </div>
          </div>

          {/* Pilih Kelas & Mapel */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ruang Kelas <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formKelasId}
                onChange={(e) => setFormKelasId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              >
                {kelasList.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mata Pelajaran <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formMapel}
                onChange={(e) => setFormMapel(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              >
                {availableMapelList.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tanggal & Jam Pelajaran */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal KBM <span className="text-rose-500">*</span>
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
                Jam / Sesi Pelajaran
              </label>
              <select
                value={formJam}
                onChange={(e) => setFormJam(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              >
                {PRESET_JAM.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Judul Bab / Topik Materi */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Judul Bab / Topik Pembahasan <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Bab 2: Sistem Persamaan Linier / Kitab Fathul Qorib Bab Thaharah"
              value={formJudul}
              onChange={(e) => setFormJudul(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>

          {/* Ringkasan Materi */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ringkasan Materi yang Diajarkan <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              placeholder="Jelaskan pokok bahasan, dalil/teori yang disampaikan, serta pemahaman santri di kelas..."
              value={formRingkasan}
              onChange={(e) => setFormRingkasan(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>

          {/* Tugas / Latihan Santri */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tugas / Latihan / PR Santri (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Latihan soal hal. 25 no. 1-5 / Menghafal bait matan 1-5"
              value={formTugas}
              onChange={(e) => setFormTugas(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
            />
          </div>

          {/* Status Ketercapaian & Link Modul */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Materi
              </label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as any)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              >
                <option value="Selesai">✅ Selesai Diajarkan</option>
                <option value="Berlanjut">⏳ Berlanjut Pertemuan Berikutnya</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Link Modul / File Materi (Opsional)
              </label>
              <input
                type="url"
                placeholder="https://drive.google.com/..."
                value={formFileUrl}
                onChange={(e) => setFormFileUrl(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
              />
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
              Simpan Jurnal Materi
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

