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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#435B48]">Catatan Kesehatan Santri</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Monitoring keluhan sakit, rawat inap, dan pengobatan di poskestren
          </p>
        </div>

        <Button
          variant="secondary"
          icon={<Plus className="h-4 w-4" />}
          onClick={handleOpenModal}
        >
          Catat Keluhan Medis
        </Button>
      </div>

      {/* Sick Banner Alert */}
      {sickCount > 0 && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200/80 p-4 flex items-center justify-between gap-3 text-rose-800">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
            <div>
              <p className="text-sm font-bold">
                Terdapat {sickCount} santri yang sedang dalam pemantauan medis / istirahat.
              </p>
              <p className="text-xs text-rose-600 mt-0.5">
                Pastikan santri mendapatkan obat dan asupan makanan secara teratur.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs & Search */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex border-b border-slate-200 gap-2 w-full sm:w-auto">
            {(['Dipantau', 'Sembuh', 'Semua'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-4 py-2 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                  statusFilter === st
                    ? 'border-[#435B48] text-[#435B48]'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {st} (
                {st === 'Semua'
                  ? kesehatanList.length
                  : kesehatanList.filter((k) => k.status === st).length}
                )
              </button>
            ))}
          </div>

          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Cari santri, keluhan, obat..."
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
        </div>
      </div>

      {/* Cards List */}
      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center text-sm text-slate-400">Memuat catatan kesehatan...</div>
        ) : filteredList.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <HeartPulse className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
            <p className="text-sm font-semibold">Tidak ada catatan kesehatan pada kategori ini.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredList.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="font-bold text-base text-slate-900">
                      {item.santri?.nama || 'Santri'}
                    </h3>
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
                    <Badge variant={item.status === 'Dipantau' ? 'danger' : 'success'}>
                      {item.status}
                    </Badge>
                  </div>

                  <p className="text-sm text-slate-800 font-semibold">
                    Keluhan: <span className="font-normal text-slate-600">{item.keluhan}</span>
                  </p>

                  {item.tindakan && (
                    <p className="text-xs text-slate-500">
                      Tindakan & Obat: {item.tindakan}
                    </p>
                  )}

                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {formatDate(item.tanggal)}
                    </span>
                    {item.santri?.asrama && (
                      <span className="flex items-center gap-1">
                        <Home className="h-3 w-3" /> Asrama: {item.santri.asrama}
                      </span>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  <Button
                    size="sm"
                    variant={item.status === 'Dipantau' ? 'primary' : 'outline'}
                    icon={<CheckCircle2 className="h-4 w-4" />}
                    onClick={() => handleToggleStatus(item)}
                  >
                    {item.status === 'Dipantau' ? 'Tandai Sembuh' : 'Ubah ke Dipantau'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal Catat Keluhan Medis */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Catat Keluhan Kesehatan Santri"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Santri *
            </label>
            <select
              value={formSantriId}
              onChange={(e) => setFormSantriId(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
            >
              {santriList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} ({s.asrama || 'Kamar -'})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Tanggal Pemeriksaan
              </label>
              <input
                type="date"
                required
                value={formTanggal}
                onChange={(e) => setFormTanggal(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Status Perawatan
              </label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              >
                <option value="Dipantau">Dipantau (Sakit / Istirahat)</option>
                <option value="Sembuh">Sembuh</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Keluhan Medis / Gejala *
            </label>
            <input
              type="text"
              required
              value={formKeluhan}
              onChange={(e) => setFormKeluhan(e.target.value)}
              placeholder="Contoh: Demam tinggi 38.5C, flu, pusing"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Tindakan / Obat Diberikan
            </label>
            <textarea
              rows={2}
              value={formTindakan}
              onChange={(e) => setFormTindakan(e.target.value)}
              placeholder="Contoh: Diberi Paracetamol 500mg, istirahat di UKS poskestren"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="secondary"
              isLoading={isSubmitting}
            >
              Simpan Catatan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

