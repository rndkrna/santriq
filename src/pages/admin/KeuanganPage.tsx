import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Plus,
  Printer,
  ArrowDownLeft,
  ArrowUpRight,
  ExternalLink,
  Upload,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { keuanganService } from '../../services/keuanganService';
import { santriService } from '../../services/santriService';
import { masterService } from '../../services/masterService';
import { TransaksiKeuangan, Santri, Kelas, Asrama } from '../../types/database.types';
import { formatRupiah, formatDateTime, formatDate } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';

export const KeuanganPage: React.FC = () => {
  const { user, role } = useAuth();
  const { alert, toast } = useDialog();
  const isSuperAdmin = role === 'super_admin' || role === 'admin';
  const isWaliKelas = role === 'wali_kelas';

  const [transaksiList, setTransaksiList] = useState<TransaksiKeuangan[]>([]);
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [asramaList, setAsramaList] = useState<Asrama[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterJenis, setFilterJenis] = useState<'Semua' | 'Pemasukan' | 'Pengeluaran'>('Semua');
  const [selectedSantriFilter, setSelectedSantriFilter] = useState('Semua');
  const [selectedKelasFilter, setSelectedKelasFilter] = useState('Semua');
  const [selectedAsramaFilter, setSelectedAsramaFilter] = useState('Semua');
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSantriId, setFormSantriId] = useState('');
  const [formJenis, setFormJenis] = useState<'Pemasukan' | 'Pengeluaran'>('Pemasukan');
  const [formNominal, setFormNominal] = useState(50000);
  const [formKeterangan, setFormKeterangan] = useState('');
  const [formFile, setFormFile] = useState<File | null>(null);

  useEffect(() => {
    loadData();
  }, [user, role]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [txData, santriData, kList, aList] = await Promise.all([
        keuanganService.getTransaksiList(),
        santriService.getAllSantri(role || undefined, user?.id),
        masterService.getKelasList(),
        masterService.getAsramaList(),
      ]);
      setTransaksiList(txData);
      setSantriList(santriData);
      setKelasList(kList);
      setAsramaList(aList);
    } catch (e) {
      console.error('Failed to load keuangan:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const openAddModal = () => {
    setFormSantriId(santriList[0]?.id || '');
    setFormJenis('Pemasukan');
    setFormNominal(50000);
    setFormKeterangan('');
    setFormFile(null);
    setIsModalOpen(true);
  };

  const handleCreateTransaksi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSantriId) {
      alert({
        title: 'Santri Belum Dipilih',
        message: 'Silakan pilih nama santri terlebih dahulu.',
        type: 'warning',
      });
      return;
    }
    if (formNominal <= 0) {
      alert({
        title: 'Nominal Tidak Valid',
        message: 'Nominal transaksi harus lebih dari Rp 0.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      let buktiFotoPath = '';
      if (formFile) {
        buktiFotoPath = await keuanganService.uploadBuktiFoto(formFile);
      }

      await keuanganService.createTransaksi({
        santriId: formSantriId,
        jenis: formJenis,
        nominal: Number(formNominal),
        keterangan: formKeterangan.trim() || undefined,
        buktiFotoPath: buktiFotoPath || undefined,
        adminId: user?.id,
      });

      setIsModalOpen(false);
      await loadData();
      toast('Transaksi keuangan santri berhasil dicatat', 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Mencatat Transaksi',
        message: err.message || 'Terjadi kesalahan sistem.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  // Filter list
  const filteredList = transaksiList.filter((tx) => {
    const matchesJenis = filterJenis === 'Semua' || tx.jenis === filterJenis;
    const matchesSantri =
      selectedSantriFilter === 'Semua' || tx.santri_id === selectedSantriFilter;
    const matchesKelas =
      selectedKelasFilter === 'Semua' ||
      tx.santri?.kelas?.nama === selectedKelasFilter ||
      tx.santri?.kelas?.id === selectedKelasFilter;
    const matchesAsrama =
      selectedAsramaFilter === 'Semua' || tx.santri?.asrama === selectedAsramaFilter;
    const matchesSearch =
      (tx.santri?.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tx.keterangan || '').toLowerCase().includes(searchQuery.toLowerCase());

    return matchesJenis && matchesSantri && matchesKelas && matchesAsrama && matchesSearch;
  });

  const totalPemasukan = filteredList
    .filter((t) => t.jenis === 'Pemasukan')
    .reduce((acc, curr) => acc + (Number(curr.nominal) || 0), 0);

  const totalPengeluaran = filteredList
    .filter((t) => t.jenis === 'Pengeluaran')
    .reduce((acc, curr) => acc + (Number(curr.nominal) || 0), 0);

  const totalSaldoSantri = santriList.reduce(
    (acc, curr) => acc + (Number(curr.saldo_jajan) || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#435B48]">Manajemen Keuangan</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {isWaliKelas
              ? 'Monitoring saldo uang jajan santri di kelas binaan Anda'
              : 'Pencatatan kas dan saldo uang jajan santri pondok pesantren'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            icon={<Printer className="h-4 w-4" />}
            onClick={handlePrintReport}
          >
            Cetak Rekap A4
          </Button>

          {isSuperAdmin && (
            <Button
              variant="secondary"
              icon={<Plus className="h-4 w-4" />}
              onClick={openAddModal}
            >
              Catat Transaksi
            </Button>
          )}
        </div>
      </div>

      {/* Printable Header (Visible only when printing) */}
      <div className="hidden print:block text-center border-b pb-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">PONDOK PESANTREN SANTRIQ</h1>
        <p className="text-sm text-slate-600">Laporan Rekapitulasi Kas & Transaksi Santri</p>
        <p className="text-xs text-slate-400 mt-1">Dicetak pada: {formatDate(new Date())}</p>
      </div>

      {/* Summary Cards */}
      {isWaliKelas ? (
        /* Tampilan Wali Kelas: Hanya melihat nominal saldo santri */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="p-4 bg-emerald-50/60 border-emerald-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Total Saldo Jajan Santri (Kelas)
              </span>
              <Wallet className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="text-xl font-extrabold text-emerald-700 mt-2">
              {formatRupiah(totalSaldoSantri)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Akumulasi uang jajan seluruh santri yang aktif di kelas Anda
            </p>
          </Card>

          <Card className="p-4 bg-slate-50 border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Jumlah Santri Binaan
              </span>
              <span className="text-xs font-bold text-slate-500">Kelas</span>
            </div>
            <p className="text-xl font-extrabold text-slate-900 mt-2">
              {santriList.length} Santri
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Data terhubung otomatis dengan wali santri
            </p>
          </Card>
        </div>
      ) : (
        /* Tampilan Super Admin: Arus Bersih, Pemasukan & Pengeluaran */
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-4 bg-emerald-50/60 border-emerald-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Total Pemasukan
              </span>
              <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="text-xl font-extrabold text-emerald-700 mt-2">
              +{formatRupiah(totalPemasukan)}
            </p>
          </Card>

          <Card className="p-4 bg-rose-50/60 border-rose-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-800 uppercase tracking-wider">
                Total Pengeluaran
              </span>
              <ArrowUpRight className="h-4 w-4 text-rose-600" />
            </div>
            <p className="text-xl font-extrabold text-rose-700 mt-2">
              -{formatRupiah(totalPengeluaran)}
            </p>
          </Card>

          <Card className="p-4 bg-slate-50 border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Arus Bersih
              </span>
              <Wallet className="h-4 w-4 text-slate-500" />
            </div>
            <p className="text-xl font-extrabold text-slate-900 mt-2">
              {formatRupiah(totalPemasukan - totalPengeluaran)}
            </p>
          </Card>
        </div>
      )}

      {/* Filters (No print) */}
      <div className="flex flex-col gap-3 no-print">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Cari transaksi atau nama santri..."
            className="w-full sm:flex-1"
          />

          <select
            value={filterJenis}
            onChange={(e) => setFilterJenis(e.target.value as any)}
            className="w-full sm:w-auto rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
          >
            <option value="Semua">Semua Jenis</option>
            <option value="Pemasukan">Pemasukan (Top Up / Masuk)</option>
            <option value="Pengeluaran">Pengeluaran (Jajan / Keluar)</option>
          </select>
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
            value={selectedSantriFilter}
            onChange={(e) => setSelectedSantriFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-[#435B48] focus:outline-none"
          >
            <option value="Semua">👤 Semua Santri</option>
            {santriList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tampilan Khusus Wali Kelas: Daftar Saldo Uang Jajan Santri */}
      {isWaliKelas ? (
        <Card className="p-0 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#435B48]">
              Daftar Saldo Uang Jajan Santri ({santriList.length} Santri)
            </h3>
            <span className="text-xs text-slate-500">
              *Hak akses terbatas: Hanya nominal saldo aktif
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50/50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">No</th>
                  <th className="py-3.5 px-4 font-semibold">Nama Santri</th>
                  <th className="py-3.5 px-4 font-semibold">Kelas</th>
                  <th className="py-3.5 px-4 font-semibold">Asrama</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Saldo Uang Jajan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {santriList
                  .filter((s) => {
                    const matchesSearch =
                      (s.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                      (s.asrama || '').toLowerCase().includes(searchQuery.toLowerCase());
                    const matchesKelas =
                      selectedKelasFilter === 'Semua' ||
                      s.kelas?.nama === selectedKelasFilter ||
                      s.kelas_id === selectedKelasFilter;
                    const matchesAsrama =
                      selectedAsramaFilter === 'Semua' || s.asrama === selectedAsramaFilter;
                    return matchesSearch && matchesKelas && matchesAsrama;
                  })
                  .map((s, idx) => (
                    <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 text-xs text-slate-400">{idx + 1}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{s.nama}</td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {s.kelas?.nama || '-'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">{s.asrama || '-'}</td>
                      <td className="py-3.5 px-4 text-right font-extrabold text-[#435B48]">
                        {formatRupiah(s.saldo_jajan)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* Transactions Table / List untuk Super Admin */
        <Card className="p-0 overflow-hidden">
          {isLoading ? (
            <div className="py-20 text-center text-sm text-slate-400">Memuat transaksi...</div>
          ) : filteredList.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <Wallet className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
              <p className="text-sm font-semibold">Tidak ada transaksi ditemukan.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-700">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Tanggal</th>
                    <th className="py-3.5 px-4 font-semibold">Nama Santri</th>
                    <th className="py-3.5 px-4 font-semibold">Jenis</th>
                    <th className="py-3.5 px-4 font-semibold">Keterangan</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Nominal</th>
                    <th className="py-3.5 px-4 font-semibold text-center no-print">Bukti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredList.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {formatDateTime(tx.created_at)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {tx.santri?.nama || 'Santri'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${
                            tx.jenis === 'Pemasukan'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {tx.jenis === 'Pemasukan' ? '+' : '-'} {tx.jenis}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                        {tx.keterangan || '-'}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-extrabold whitespace-nowrap ${
                          tx.jenis === 'Pemasukan' ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {tx.jenis === 'Pemasukan' ? '+' : '-'} {formatRupiah(tx.nominal)}
                      </td>
                      <td className="py-3.5 px-4 text-center no-print">
                        {tx.bukti_foto_path ? (
                          <a
                            href={tx.bukti_foto_path}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center text-xs font-semibold text-[#435B48] hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5 mr-1" /> Lihat
                          </a>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Modal Tambah Transaksi */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Catat Transaksi Keuangan"
        maxWidth="md"
      >
        <form onSubmit={handleCreateTransaksi} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Pilih Santri *
            </label>
            <select
              value={formSantriId}
              onChange={(e) => setFormSantriId(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
            >
              {santriList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} ({s.kelas?.nama || 'Tanpa Kelas'}) - Saldo: {formatRupiah(s.saldo_jajan)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Jenis Transaksi
              </label>
              <select
                value={formJenis}
                onChange={(e) => setFormJenis(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              >
                <option value="Pemasukan">Pemasukan (Top Up Saldo)</option>
                <option value="Pengeluaran">Pengeluaran (Jajan / Kas)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Nominal (Rp) *
              </label>
              <input
                type="number"
                min="1000"
                step="5000"
                required
                value={formNominal}
                onChange={(e) => setFormNominal(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Keterangan Transaksi
            </label>
            <input
              type="text"
              value={formKeterangan}
              onChange={(e) => setFormKeterangan(e.target.value)}
              placeholder="Contoh: Kiriman uang saku wali / Jajan kantin"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Lampirkan Foto Bukti (Opsional)
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-4 cursor-pointer hover:bg-slate-50 transition-colors">
              <Upload className="h-6 w-6 text-slate-400 mb-1" />
              <span className="text-xs text-slate-600 font-semibold">
                {formFile ? formFile.name : 'Pilih file struk / transfer'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFormFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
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
              Simpan Transaksi
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

