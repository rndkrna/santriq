import React, { useState, useEffect } from 'react';
import {
  HeartPulse,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Home,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { kesehatanService } from '../../services/kesehatanService';
import { santriService } from '../../services/santriService';
import { masterService } from '../../services/masterService';
import { KesehatanSantri, Santri, Kelas, Asrama } from '../../types/database.types';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { SearchInput } from '../../components/common/SearchInput';

export const KesehatanPage: React.FC = () => {
  const { user, role } = useAuth();
  const { alert, toast } = useDialog();
  const [kesehatanList, setKesehatanList] = useState<KesehatanSantri[]>([]);
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [asramaList, setAsramaList] = useState<Asrama[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | 'Dipantau' | 'Sembuh'>('Dipantau');
  const [selectedKelasFilter, setSelectedKelasFilter] = useState('Semua');
  const [selectedAsramaFilter, setSelectedAsramaFilter] = useState('Semua');
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formSantriId, setFormSantriId] = useState('');
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [formKeluhan, setFormKeluhan] = useState('');
  const [formTindakan, setFormTindakan] = useState('');
  const [formStatus, setFormStatus] = useState<'Dipantau' | 'Sembuh'>('Dipantau');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, [user, role]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [kData, sData, kList, aList] = await Promise.all([
        kesehatanService.getKesehatanList({
          role: role || undefined,
          currentUserId: user?.id,
        }),
        santriService.getAllSantri(role || undefined, user?.id),
        masterService.getKelasList(),
        masterService.getAsramaList(),
      ]);
      setKesehatanList(kData);
      setSantriList(sData);
      setKelasList(kList);
      setAsramaList(aList);
      if (sData.length > 0) {
        setFormSantriId(sData[0].id);
      }
    } catch (e) {
      console.error('Failed to load kesehatan data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = () => {
    setFormSantriId(santriList[0]?.id || '');
    setFormTanggal(new Date().toISOString().split('T')[0]);
    setFormKeluhan('');
    setFormTindakan('');
    setFormStatus('Dipantau');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSantriId || !formKeluhan.trim()) {
      alert({
        title: 'Form Belum Lengkap',
        message: 'Santri dan keluhan sakit/kondisi kesehatan wajib diisi.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      await kesehatanService.createKesehatan({
        santriId: formSantriId,
        tanggal: formTanggal,
        keluhan: formKeluhan.trim(),
        tindakan: formTindakan.trim() || undefined,
        status: formStatus,
      });

      setIsModalOpen(false);
      await loadData();
      toast('Catatan kesehatan santri berhasil disimpan', 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Menyimpan Catatan',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (item: KesehatanSantri) => {
    const nextStatus = item.status === 'Dipantau' ? 'Sembuh' : 'Dipantau';
    try {
      await kesehatanService.updateStatusKesehatan(item.id, nextStatus);
      setKesehatanList((prev) =>
        prev.map((k) => (k.id === item.id ? { ...k, status: nextStatus } : k))
      );
      toast(`Status kesehatan diubah menjadi: ${nextStatus}`, 'info');
    } catch (err: any) {
      alert({
        title: 'Gagal Mengubah Status',
        message: err.message,
        type: 'error',
      });
    }
  };

  const filteredList = kesehatanList.filter((k) => {
    const matchesStatus = statusFilter === 'Semua' || k.status === statusFilter;
    const matchesSearch =
      (k.santri?.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (k.keluhan || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (k.tindakan || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesKelas =
      selectedKelasFilter === 'Semua' ||
      k.santri?.kelas?.nama === selectedKelasFilter ||
      (k.santri as any)?.kelas_id === selectedKelasFilter;
    const matchesAsrama =
      selectedAsramaFilter === 'Semua' || k.santri?.asrama === selectedAsramaFilter;

    return matchesStatus && matchesSearch && matchesKelas && matchesAsrama;
  });

  const sickCount = kesehatanList.filter((k) => k.status === 'Dipantau').length;

  const sembuhCount = kesehatanList.filter((k) => k.status === 'Sembuh').length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Kesehatan Santri</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Monitoring keluhan sakit, rawat inap, dan pengobatan di poskestren
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#435B48] text-white text-xs sm:text-sm font-semibold shadow-sm hover:bg-[#344638] transition-all cursor-pointer shrink-0"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Catat Keluhan Santri</span>
        </button>
      </div>

      {/* Health Stats Summary — matching CODETEA-4 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-slate-100/80 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-rose-100 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{sickCount}</p>
              <p className="text-[11px] text-slate-500 font-medium">Dipantau</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100/80 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{sembuhCount}</p>
              <p className="text-[11px] text-slate-500 font-medium">Sembuh</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sick Banner Alert */}
      {sickCount > 0 && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200/80 p-3.5 flex items-center gap-3 text-rose-800">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
          <div>
            <p className="text-xs font-bold">
              {sickCount} santri dalam pemantauan medis / istirahat.
            </p>
            <p className="text-[11px] text-rose-600 mt-0.5">
              Pastikan santri mendapatkan obat dan asupan makanan secara teratur.
            </p>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col gap-3">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Cari santri, keluhan, obat..."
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
        </div>

        {/* Tab Chips */}
        <div className="flex gap-2">
          {(['Dipantau', 'Sembuh', 'Semua'] as const).map((st) => {
            const count = st === 'Semua' ? kesehatanList.length : kesehatanList.filter((k) => k.status === st).length;
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  statusFilter === st
                    ? 'bg-[#435B48] text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Health Record Cards — matching CODETEA-4 */}
      {isLoading ? (
        <div className="py-20 text-center text-sm text-slate-400">Memuat catatan kesehatan...</div>
      ) : filteredList.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <HeartPulse className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
          <p className="text-sm font-semibold">Tidak ada catatan kesehatan pada kategori ini.</p>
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
                <div className="h-10 w-10 rounded-full bg-rose-100 flex items-center justify-center shrink-0 mt-0.5">
                  <HeartPulse className="h-5 w-5 text-rose-500" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">
                        {item.santri?.nama || 'Santri'}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {item.santri?.kelas?.nama && (
                          <span className="text-[10px] text-slate-400">
                            {item.santri.kelas.nama}
                          </span>
                        )}
                        {item.santri?.asrama && (
                          <span className="text-[10px] text-slate-400">
                            • {item.santri.asrama}
                          </span>
                        )}
                      </div>
                    </div>
                    <Badge variant={item.status === 'Dipantau' ? 'danger' : 'success'}>
                      {item.status}
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-700">
                    <span className="font-semibold">Keluhan:</span>{' '}
                    <span className="text-slate-600">{item.keluhan}</span>
                  </p>

                  {item.tindakan && (
                    <p className="text-[11px] text-slate-500">
                      Tindakan: {item.tindakan}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-1.5">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {formatDate(item.tanggal)}
                    </span>
                    <Button
                      size="sm"
                      variant={item.status === 'Dipantau' ? 'primary' : 'outline'}
                      onClick={() => handleToggleStatus(item)}
                    >
                      {item.status === 'Dipantau' ? 'Tandai Sembuh' : 'Dipantau'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Catat Keluhan Medis */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Catat Keluhan Kesehatan Santri"
        subtitle="Catat riwayat keluhan, diagnosa awal, dan tindakan penanganan medis santri"
        maxWidth="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Santri Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Pilih Santri <span className="text-rose-500">*</span>
            </label>
            <select
              value={formSantriId}
              onChange={(e) => setFormSantriId(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm focus:border-[#435B48] focus:ring-2 focus:ring-[#435B48]/20 transition-all outline-none"
            >
              {santriList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} — {s.kelas?.nama ? `Kelas ${s.kelas.nama}` : ''} {s.asrama ? `(${s.asrama})` : ''}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400">
              Pilih santri yang sedang mengalami gangguan kesehatan atau dirawat.
            </p>
          </div>

          {/* Tanggal & Status (2 Kolom di Desktop) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Tanggal Pemeriksaan <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={formTanggal}
                onChange={(e) => setFormTanggal(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm focus:border-[#435B48] focus:ring-2 focus:ring-[#435B48]/20 transition-all outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Status Perawatan <span className="text-rose-500">*</span>
              </label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm focus:border-[#435B48] focus:ring-2 focus:ring-[#435B48]/20 transition-all outline-none"
              >
                <option value="Dipantau">🟡 Dipantau (Sakit / Rawat UKS)</option>
                <option value="Sembuh">🟢 Sembuh (Sudah Pulih)</option>
              </select>
            </div>
          </div>

          {/* Keluhan Sakit */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Keluhan Medis / Gejala Sakit <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formKeluhan}
              onChange={(e) => setFormKeluhan(e.target.value)}
              placeholder="Contoh: Demam 38.5°C, pusing, batuk pilek, nyeri perut"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm focus:border-[#435B48] focus:ring-2 focus:ring-[#435B48]/20 transition-all outline-none"
            />
          </div>

          {/* Tindakan / Obat Diberikan */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Tindakan / Penanganan & Obat yang Diberikan
            </label>
            <textarea
              rows={3}
              value={formTindakan}
              onChange={(e) => setFormTindakan(e.target.value)}
              placeholder="Contoh: Diberi Paracetamol 500mg sesudah makan, dikompres air hangat, istirahat di poskestren"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm focus:border-[#435B48] focus:ring-2 focus:ring-[#435B48]/20 transition-all outline-none resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-5 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold"
            >
              Batal
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-[#435B48] text-white text-xs sm:text-sm font-semibold shadow-sm hover:bg-[#344638] transition-all"
            >
              Simpan Catatan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

