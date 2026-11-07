import React, { useState, useEffect } from 'react';
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  User,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { perizinanService } from '../../services/perizinanService';
import { masterService } from '../../services/masterService';
import { Perizinan, Kelas, Asrama } from '../../types/database.types';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';

export const PerizinanPage: React.FC = () => {
  const { user, role } = useAuth();
  const { confirm, alert, toast } = useDialog();
  const [izinList, setIzinList] = useState<Perizinan[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [asramaList, setAsramaList] = useState<Asrama[]>([]);
  const [activeTab, setActiveTab] = useState<'Semua' | 'Menunggu' | 'Disetujui' | 'Ditolak'>('Menunggu');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKelasFilter, setSelectedKelasFilter] = useState('Semua');
  const [selectedAsramaFilter, setSelectedAsramaFilter] = useState('Semua');
  const [selectedKategoriFilter, setSelectedKategoriFilter] = useState('Semua');
  const [isLoading, setIsLoading] = useState(true);

  // Reject Modal State
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectingIzinId, setRejectingIzinId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, [user, role]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [data, kList, aList] = await Promise.all([
        perizinanService.getPerizinanList({
          role: role || undefined,
          currentUserId: user?.id,
        }),
        masterService.getKelasList(),
        masterService.getAsramaList(),
      ]);
      setIzinList(data);
      setKelasList(kList);
      setAsramaList(aList);
    } catch (e) {
      console.error('Failed to load perizinan:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    const confirmed = await confirm({
      title: 'Persetujuan Izin Santri',
      message: 'Apakah Anda yakin ingin menyetujui permohonan izin ini?',
      confirmText: 'Ya, Setujui',
      cancelText: 'Batal',
      variant: 'primary',
    });
    if (confirmed) {
      try {
        await perizinanService.updateStatusPerizinan(id, 'Disetujui');
        setIzinList((prev) =>
          prev.map((i) => (i.id === id ? { ...i, status: 'Disetujui' } : i))
        );
        toast('Permohonan izin berhasil disetujui', 'success');
      } catch (err: any) {
        alert({
          title: 'Gagal Menyetujui Izin',
          message: err.message,
          type: 'error',
        });
      }
    }
  };

  const openRejectModal = (id: string) => {
    setRejectingIzinId(id);
    setRejectReason('');
    setIsRejectModalOpen(true);
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingIzinId) return;

    try {
      setIsSubmitting(true);
      await perizinanService.updateStatusPerizinan(
        rejectingIzinId,
        'Ditolak',
        rejectReason.trim() || undefined
      );

      setIzinList((prev) =>
        prev.map((i) =>
          i.id === rejectingIzinId
            ? { ...i, status: 'Ditolak', alasan_tolak: rejectReason.trim() }
            : i
        )
      );
      setIsRejectModalOpen(false);
      toast('Permohonan izin ditolak', 'info');
    } catch (err: any) {
      alert({
        title: 'Gagal Menolak Izin',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredList = izinList.filter((item) => {
    const matchesTab = activeTab === 'Semua' || item.status === activeTab;
    const matchesSearch =
      (item.santri?.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.alasan || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesKelas =
      selectedKelasFilter === 'Semua' ||
      item.santri?.kelas?.nama === selectedKelasFilter ||
      item.santri?.kelas?.id === selectedKelasFilter;
    const matchesAsrama =
      selectedAsramaFilter === 'Semua' || item.santri?.asrama === selectedAsramaFilter;
    const matchesKategori =
      selectedKategoriFilter === 'Semua' || item.kategori === selectedKategoriFilter;

    return matchesTab && matchesSearch && matchesKelas && matchesAsrama && matchesKategori;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#435B48]">Manajemen Perizinan</h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Verifikasi permohonan santri untuk keluar atau pulang ke rumah
        </p>
      </div>

      {/* Tabs, Search & Filters */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex border-b border-slate-200 w-full sm:w-auto gap-2">
            {(['Menunggu', 'Disetujui', 'Ditolak', 'Semua'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                  activeTab === tab
                    ? 'border-[#435B48] text-[#435B48]'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab} (
                {tab === 'Semua'
                  ? izinList.length
                  : izinList.filter((i) => i.status === tab).length}
                )
              </button>
            ))}
          </div>

          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Cari perizinan / nama santri..."
            className="w-full sm:w-72"
          />
        </div>

        {/* Filter Per Kelas & Per Asrama */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-500">Filter:</span>
          <select
            value={selectedKelasFilter}
            onChange={(e) => setSelectedKelasFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-[#435B48] focus:outline-none"
          >
            <option value="Semua">🏫 Semua Kelas</option>
            {kelasList.map((k) => (
              <option key={k.id} value={k.nama}>
                {k.nama}
              </option>
            ))}
          </select>

          <select
            value={selectedAsramaFilter}
            onChange={(e) => setSelectedAsramaFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-[#435B48] focus:outline-none"
          >
            <option value="Semua">🏠 Semua Asrama</option>
            {asramaList.map((a) => (
              <option key={a.id} value={a.nama}>
                {a.nama}
              </option>
            ))}
          </select>

          <select
            value={selectedKategoriFilter}
            onChange={(e) => setSelectedKategoriFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-[#435B48] focus:outline-none"
          >
            <option value="Semua">📋 Semua Kategori Izin</option>
            <option value="Izin Pulang">🏠 Izin Pulang / Libur</option>
            <option value="Izin Keluar Sementara">🚶‍♂️ Izin Keluar Sementara</option>
            <option value="Izin Sakit">🏥 Izin Sakit / Berobat</option>
            <option value="Izin Mendesak">⚠️ Izin Mendesak / Khusus</option>
            <option value="Izin Lainnya">📝 Izin Lainnya</option>
          </select>
        </div>
      </div>

      {/* Cards List */}
      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center text-sm text-slate-400">Memuat data perizinan...</div>
        ) : filteredList.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <FileText className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
            <p className="text-sm font-semibold">Tidak ada pengajuan perizinan pada tab ini.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredList.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-base text-slate-900">
                      {item.santri?.nama || 'Santri'}
                    </h3>
                    <span className="text-[11px] bg-[#435B48]/10 text-[#435B48] px-2 py-0.5 rounded-md font-semibold border border-[#435B48]/20">
                      {item.kategori || 'Izin Pulang'}
                    </span>
                    {item.santri?.kelas?.nama && (
                      <span className="text-[11px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md font-medium border border-emerald-100">
                        🏫 {item.santri.kelas.nama}
                      </span>
                    )}
                    {item.santri?.asrama && (
                      <span className="text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-medium border border-blue-100">
                        🏠 {item.santri.asrama}
                      </span>
                    )}
                    <Badge
                      variant={
                        item.status === 'Disetujui'
                          ? 'success'
                          : item.status === 'Ditolak'
                          ? 'danger'
                          : 'warning'
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>

                  <p className="text-sm text-slate-700 font-medium">{item.alasan}</p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Rentang: {formatDate(item.tanggal_mulai)} s/d {formatDate(item.tanggal_selesai)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      Diajukan: {formatDate(item.created_at)}
                    </span>
                  </div>

                  {item.alasan_tolak && (
                    <div className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 border border-rose-100">
                      <strong>Catatan Penolakan:</strong> {item.alasan_tolak}
                    </div>
                  )}
                </div>

                {item.status === 'Menunggu' && (
                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    <Button
                      size="sm"
                      variant="primary"
                      icon={<CheckCircle className="h-4 w-4" />}
                      onClick={() => handleApprove(item.id)}
                    >
                      Setujui
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      icon={<XCircle className="h-4 w-4" />}
                      onClick={() => openRejectModal(item.id)}
                    >
                      Tolak
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal Tolak Izin */}
      <Modal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        title="Tolak Permohonan Izin"
        maxWidth="sm"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Alasan Penolakan *
            </label>
            <textarea
              required
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Contoh: Mendekati jadwal ujian pondok / hafalan belum tuntas."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsRejectModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="danger"
              isLoading={isSubmitting}
            >
              Konfirmasi Tolak
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

