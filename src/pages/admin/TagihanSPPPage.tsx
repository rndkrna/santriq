import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Plus,
  CheckCircle,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { sppService } from '../../services/sppService';
import { masterService } from '../../services/masterService';
import { TagihanSPP, Kelas, Asrama } from '../../types/database.types';
import { formatRupiah, formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';

export const TagihanSPPPage: React.FC = () => {
  const { user, role } = useAuth();
  const { alert, toast } = useDialog();
  const isSuperAdmin = role === 'super_admin' || role === 'admin';

  const [tagihanList, setTagihanList] = useState<TagihanSPP[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [asramaList, setAsramaList] = useState<Asrama[]>([]);
  const [activeTab, setActiveTab] = useState<'Semua' | 'belum_bayar' | 'menunggu_konfirmasi' | 'lunas'>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKelasFilter, setSelectedKelasFilter] = useState('Semua');
  const [selectedAsramaFilter, setSelectedAsramaFilter] = useState('Semua');
  const [isLoading, setIsLoading] = useState(true);

  // Bulk Modal
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkBulan, setBulkBulan] = useState('Juli 2026');
  const [bulkNominal, setBulkNominal] = useState(500000);
  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);

  // Verification Modal
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [selectedTagihan, setSelectedTagihan] = useState<TagihanSPP | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [isVerifySubmitting, setIsVerifySubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [data, kList, aList] = await Promise.all([
        sppService.getTagihanList(),
        masterService.getKelasList(),
        masterService.getAsramaList(),
      ]);
      setTagihanList(data);
      setKelasList(kList);
      setAsramaList(aList);
    } catch (e) {
      console.error('Failed to load SPP:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsBulkSubmitting(true);
      const res = await sppService.generateBulkSPP(bulkBulan, bulkNominal);
      setIsBulkModalOpen(false);
      await loadData();
      toast(`Berhasil membuat ${res.count} tagihan SPP untuk bulan ${bulkBulan}.`, 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Generate SPP',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const openVerifyModal = (item: TagihanSPP) => {
    setSelectedTagihan(item);
    setAdminNote(item.catatan_admin || '');
    setIsVerifyModalOpen(true);
  };

  const handleUpdateStatus = async (status: 'lunas' | 'belum_bayar') => {
    if (!selectedTagihan) return;
    try {
      setIsVerifySubmitting(true);
      await sppService.updateStatusTagihan(
        selectedTagihan.id,
        status,
        adminNote.trim() || undefined,
        user?.id
      );

      setTagihanList((prev) =>
        prev.map((t) =>
          t.id === selectedTagihan.id
            ? { ...t, status, catatan_admin: adminNote.trim() }
            : t
        )
      );
      setIsVerifyModalOpen(false);
      toast(`Status tagihan berhasil diubah ke: ${status === 'lunas' ? 'Lunas' : 'Belum Bayar'}`, 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Memperbarui Status',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsVerifySubmitting(false);
    }
  };

  const filteredList = tagihanList.filter((item) => {
    const matchesTab = activeTab === 'Semua' || item.status === activeTab;
    const matchesSearch =
      (item.santri?.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.bulan || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesKelas =
      selectedKelasFilter === 'Semua' ||
      item.santri?.kelas?.nama === selectedKelasFilter ||
      item.santri?.kelas?.id === selectedKelasFilter;
    const matchesAsrama =
      selectedAsramaFilter === 'Semua' || item.santri?.asrama === selectedAsramaFilter;

    return matchesTab && matchesSearch && matchesKelas && matchesAsrama;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#435B48]">Manajemen Tagihan SPP</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Daftar tagihan syahriah / SPP bulanan santri dan verifikasi bukti transfer
          </p>
        </div>

        {isSuperAdmin && (
          <Button
            variant="secondary"
            icon={<Sparkles className="h-4 w-4" />}
            onClick={() => setIsBulkModalOpen(true)}
          >
            Generate Tagihan Bulk
          </Button>
        )}
      </div>

      {/* Filter Tabs, Search & Filters */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex border-b border-slate-200 gap-2 w-full sm:w-auto overflow-x-auto">
            {[
              { key: 'Semua', label: 'Semua' },
              { key: 'menunggu_konfirmasi', label: 'Menunggu Konfirmasi' },
              { key: 'belum_bayar', label: 'Belum Bayar' },
              { key: 'lunas', label: 'Lunas' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-4 py-2 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-all ${
                  activeTab === tab.key
                    ? 'border-[#435B48] text-[#435B48]'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.label} (
                {tab.key === 'Semua'
                  ? tagihanList.length
                  : tagihanList.filter((t) => t.status === tab.key).length}
                )
              </button>
            ))}
          </div>

          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Cari santri atau bulan..."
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

      {/* Table / List */}
      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center text-sm text-slate-400">Memuat data tagihan SPP...</div>
        ) : filteredList.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Receipt className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
            <p className="text-sm font-semibold">Tidak ada tagihan SPP pada kategori ini.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Santri</th>
                  <th className="py-3.5 px-4 font-semibold">Bulan</th>
                  <th className="py-3.5 px-4 font-semibold">Nominal</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Bukti Bayar</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div>{item.santri?.nama || 'Santri'}</div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 font-normal mt-0.5">
                        {item.santri?.kelas?.nama && <span>🏫 {item.santri.kelas.nama}</span>}
                        {item.santri?.asrama && <span>🏠 {item.santri.asrama}</span>}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                      {item.bulan}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-[#435B48]">
                      {formatRupiah(item.nominal)}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          item.status === 'lunas'
                            ? 'success'
                            : item.status === 'menunggu_konfirmasi'
                            ? 'warning'
                            : 'danger'
                        }
                      >
                        {item.status === 'lunas'
                          ? 'Lunas'
                          : item.status === 'menunggu_konfirmasi'
                          ? 'Perlu Verifikasi'
                          : 'Belum Bayar'}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {item.bukti_bayar_url ? (
                        <a
                          href={item.bukti_bayar_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center text-[#435B48] font-bold hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5 mr-1" /> Lihat Bukti
                        </a>
                      ) : (
                        <span className="text-slate-300">Belum ada</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isSuperAdmin && (
                        <Button
                          size="sm"
                          variant={item.status === 'menunggu_konfirmasi' ? 'secondary' : 'outline'}
                          onClick={() => openVerifyModal(item)}
                        >
                          {item.status === 'menunggu_konfirmasi' ? 'Verifikasi' : 'Ubah Status'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal Generate Bulk */}
      <Modal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        title="Generate Tagihan SPP Massal"
        maxWidth="md"
      >
        <form onSubmit={handleGenerateBulk} className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Fitur ini secara otomatis membuat tagihan SPP untuk <strong>seluruh santri aktif</strong>{' '}
            pada bulan terpilih yang belum memiliki tagihan.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Bulan & Tahun Tagihan *
            </label>
            <input
              type="text"
              required
              value={bulkBulan}
              onChange={(e) => setBulkBulan(e.target.value)}
              placeholder="Contoh: Juli 2026 / Agustus 2026"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Nominal SPP (Rp) *
            </label>
            <input
              type="number"
              min="10000"
              step="50000"
              required
              value={bulkNominal}
              onChange={(e) => setBulkNominal(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsBulkModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="secondary"
              isLoading={isBulkSubmitting}
            >
              Proses Generate
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Verifikasi Pembayaran */}
      <Modal
        isOpen={isVerifyModalOpen}
        onClose={() => setIsVerifyModalOpen(false)}
        title="Verifikasi Pembayaran SPP"
        maxWidth="md"
      >
        {selectedTagihan && (
          <div className="space-y-4">
            <div className="p-3.5 bg-slate-50 rounded-xl space-y-1.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Santri:</span>
                <span className="font-bold text-slate-900">{selectedTagihan.santri?.nama}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Bulan:</span>
                <span className="font-semibold">{selectedTagihan.bulan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nominal:</span>
                <span className="font-bold text-[#435B48]">
                  {formatRupiah(selectedTagihan.nominal)}
                </span>
              </div>
            </div>

            {selectedTagihan.bukti_bayar_url ? (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Bukti Pembayaran / Struk:
                </label>
                <div className="border border-slate-200 rounded-xl overflow-hidden max-h-60 flex items-center justify-center bg-slate-50">
                  <img
                    src={selectedTagihan.bukti_bayar_url}
                    alt="Bukti Transfer"
                    className="max-h-60 object-contain w-full"
                  />
                </div>
              </div>
            ) : (
              <div className="p-4 bg-amber-50 rounded-xl text-amber-800 text-xs">
                Santri / wali belum mengunggah bukti transfer.
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Catatan Admin (Opsional)
              </label>
              <input
                type="text"
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Contoh: Diterima via transfer Mandiri"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="danger"
                size="sm"
                isLoading={isVerifySubmitting}
                onClick={() => handleUpdateStatus('belum_bayar')}
              >
                Tolak / Belum Lunas
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={<CheckCircle className="h-4 w-4" />}
                isLoading={isVerifySubmitting}
                onClick={() => handleUpdateStatus('lunas')}
              >
                Konfirmasi Lunas
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

