import React, { useState, useEffect } from 'react';
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  User,
  LogOut,
  TimerReset,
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
import { TabDropdown } from '../../components/common/TabDropdown';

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

  const menungguCount = izinList.filter((i) => i.status === 'Menunggu').length;
  const disetujuiCount = izinList.filter((i) => i.status === 'Disetujui').length;
  const ditolakCount = izinList.filter((i) => i.status === 'Ditolak').length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Perizinan</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Verifikasi permohonan santri untuk keluar atau pulang ke rumah
        </p>
      </div>

      {/* Status Summary Cards — matching CODETEA-2 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-100/80 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{menungguCount}</p>
              <p className="text-[11px] text-slate-500 font-medium">Menunggu</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100/80 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <LogOut className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{disetujuiCount}</p>
              <p className="text-[11px] text-slate-500 font-medium">Disetujui</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100/80 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-rose-100 flex items-center justify-center">
              <TimerReset className="h-5 w-5 text-rose-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{ditolakCount}</p>
              <p className="text-[11px] text-slate-500 font-medium">Ditolak</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Cari perizinan / nama santri..."
          className="w-full"
        />

        {/* Filter Pills */}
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

        {/* Status Dropdown Selector */}
        <TabDropdown
          options={[
            { id: 'Menunggu', label: 'Menunggu Persetujuan', icon: <Clock className="h-4 w-4 text-amber-500" />, badge: izinList.filter((i) => i.status === 'Menunggu').length },
            { id: 'Disetujui', label: 'Disetujui', icon: <CheckCircle className="h-4 w-4 text-emerald-500" />, badge: izinList.filter((i) => i.status === 'Disetujui').length },
            { id: 'Ditolak', label: 'Ditolak', icon: <XCircle className="h-4 w-4 text-rose-500" />, badge: izinList.filter((i) => i.status === 'Ditolak').length },
            { id: 'Semua', label: 'Semua Status Izin', badge: izinList.length },
          ]}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as any)}
          label="Filter Status Izin"
          className="w-full sm:w-auto"
        />
      </div>

      {/* Permission Request Cards — matching CODETEA-2 card list */}
      {isLoading ? (
        <div className="py-20 text-center text-sm text-slate-400">Memuat data perizinan...</div>
      ) : filteredList.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <FileText className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
          <p className="text-sm font-semibold">Tidak ada pengajuan perizinan pada tab ini.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-100/80 p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="h-10 w-10 rounded-full bg-[#E67E22]/15 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="h-5 w-5 text-[#E67E22]" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">
                        {item.santri?.nama || 'Santri'}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="text-[10px] bg-[#435B48]/10 text-[#435B48] px-1.5 py-0.5 rounded font-semibold">
                          {item.kategori || 'Izin Pulang'}
                        </span>
                        {item.santri?.kelas?.nama && (
                          <span className="text-[10px] text-slate-400">
                            {item.santri.kelas.nama}
                          </span>
                        )}
                      </div>
                    </div>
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

                  <p className="text-xs text-slate-600 leading-relaxed">{item.alasan}</p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(item.tanggal_mulai)} — {formatDate(item.tanggal_selesai)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(item.created_at)}
                    </span>
                  </div>

                  {item.alasan_tolak && (
                    <div className="rounded-xl bg-rose-50 p-2.5 text-[11px] text-rose-700 border border-rose-100 mt-1">
                      <strong>Catatan Penolakan:</strong> {item.alasan_tolak}
                    </div>
                  )}

                  {item.status === 'Menunggu' && (
                    <div className="flex items-center gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="primary"
                        icon={<CheckCircle className="h-3.5 w-3.5" />}
                        onClick={() => handleApprove(item.id)}
                      >
                        Setujui
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        icon={<XCircle className="h-3.5 w-3.5" />}
                        onClick={() => openRejectModal(item.id)}
                      >
                        Tolak
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tolak Izin */}
      <Modal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        title="Tolak Permohonan Izin"
        subtitle="Berikan keterangan jelas terkait alasan permohonan izin santri tidak disetujui"
        maxWidth="md"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Alasan Penolakan <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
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

