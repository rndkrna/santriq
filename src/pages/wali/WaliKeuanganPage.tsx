import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Plus,
  Sliders,
  ArrowDownLeft,
  ArrowUpRight,
  ExternalLink,
} from 'lucide-react';
import { useWaliSantri } from '../../contexts/WaliSantriContext';
import { useDialog } from '../../contexts/DialogContext';
import { keuanganService } from '../../services/keuanganService';
import { TransaksiKeuangan } from '../../types/database.types';
import { formatRupiah, formatDateTime } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { TabDropdown } from '../../components/common/TabDropdown';

export const WaliKeuanganPage: React.FC = () => {
  const { selectedSantri, refreshSantriList } = useWaliSantri();
  const { alert, toast } = useDialog();
  const [transaksiList, setTransaksiList] = useState<TransaksiKeuangan[]>([]);
  const [filterJenis, setFilterJenis] = useState<'Semua' | 'Pemasukan' | 'Pengeluaran'>('Semua');
  const [isLoading, setIsLoading] = useState(true);

  // Top Up Modal
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [topUpNominal, setTopUpNominal] = useState(100000);
  const [isTopUpSubmitting, setIsTopUpSubmitting] = useState(false);

  // Limit Modal
  const [isLimitOpen, setIsLimitOpen] = useState(false);
  const [limitNominal, setLimitNominal] = useState(selectedSantri?.jajan_limit || 20000);
  const [isLimitSubmitting, setIsLimitSubmitting] = useState(false);

  useEffect(() => {
    if (selectedSantri) {
      loadTransaksi(selectedSantri.id);
      setLimitNominal(selectedSantri.jajan_limit || 20000);
    }
  }, [selectedSantri]);

  const loadTransaksi = async (santriId: string) => {
    try {
      setIsLoading(true);
      const data = await keuanganService.getTransaksiList({ santriId });
      setTransaksiList(data);
    } catch (e) {
      console.error('Failed to load transaksi:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTopUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSantri || topUpNominal <= 0) return;
    try {
      setIsTopUpSubmitting(true);
      await keuanganService.createTransaksi({
        santriId: selectedSantri.id,
        jenis: 'Pemasukan',
        nominal: Number(topUpNominal),
        keterangan: 'Top Up Saldo Jajan via Wali Santri',
      });
      setIsTopUpOpen(false);
      await refreshSantriList();
      if (selectedSantri) await loadTransaksi(selectedSantri.id);
      toast('Top up saldo santri berhasil!', 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Top Up',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsTopUpSubmitting(false);
    }
  };

  const handleLimitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSantri) return;
    try {
      setIsLimitSubmitting(true);
      await keuanganService.updateJajanLimit(selectedSantri.id, Number(limitNominal));
      setIsLimitOpen(false);
      await refreshSantriList();
      toast('Batas limit jajan harian berhasil diperbarui!', 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Memperbarui Limit',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsLimitSubmitting(false);
    }
  };

  if (!selectedSantri) {
    return <div className="py-12 text-center text-slate-400">Pilih santri terlebih dahulu.</div>;
  }

  const filteredList = transaksiList.filter(
    (t) => filterJenis === 'Semua' || t.jenis === filterJenis
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Keuangan & Uang Saku</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Monitoring mutasi uang saku harian santri di kantin pesantren
        </p>
      </div>

      {/* Wallet Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#435B48] to-[#2E3E32] p-5 text-white shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white/70">Dompet Digital Santri</span>
          <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-bold">
            Limit: {formatRupiah(selectedSantri.jajan_limit)} / hari
          </span>
        </div>

        <p className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
          {formatRupiah(selectedSantri.saldo_jajan)}
        </p>

        <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 gap-3">
          <button
            onClick={() => setIsTopUpOpen(true)}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#E67E22] hover:bg-[#D35400] text-white text-xs font-bold transition-colors shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Isi Saldo Jajan</span>
          </button>
          <button
            onClick={() => setIsLimitOpen(true)}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
          >
            <Sliders className="h-4 w-4" />
            <span>Atur Limit Harian</span>
          </button>
        </div>
      </div>

      {/* Filter Dropdown Selector */}
      <div>
        <TabDropdown
          options={[
            { id: 'Semua', label: 'Semua Transaksi', icon: <Wallet className="h-4 w-4" /> },
            { id: 'Pemasukan', label: 'Pemasukan / Top-up', icon: <ArrowDownLeft className="h-4 w-4 text-emerald-500" /> },
            { id: 'Pengeluaran', label: 'Pengeluaran Uang Saku', icon: <ArrowUpRight className="h-4 w-4 text-rose-500" /> },
          ]}
          activeTab={filterJenis}
          onChange={(id) => setFilterJenis(id as 'Semua' | 'Pemasukan' | 'Pengeluaran')}
          label="Filter Jenis Transaksi"
        />
      </div>

      {/* Transactions List */}
      <div className="space-y-2.5">
        {isLoading ? (
          <div className="py-12 text-center text-xs text-slate-400">Memuat transaksi...</div>
        ) : filteredList.length === 0 ? (
          <div className="py-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
            <Wallet className="mx-auto h-10 w-10 text-slate-300 mb-2 stroke-1" />
            <p className="text-xs font-semibold">Tidak ada riwayat transaksi pada kategori ini.</p>
          </div>
        ) : (
          filteredList.map((tx) => (
            <div key={tx.id} className="p-3.5 bg-white rounded-2xl border border-slate-100/80 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                    tx.jenis === 'Pemasukan'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-rose-50 text-rose-600'
                  }`}
                >
                  {tx.jenis === 'Pemasukan' ? (
                    <ArrowDownLeft className="h-4 w-4" />
                  ) : (
                    <ArrowUpRight className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1">
                    {tx.keterangan || tx.jenis}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {formatDateTime(tx.created_at)}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span
                  className={`text-xs font-extrabold ${
                    tx.jenis === 'Pemasukan' ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {tx.jenis === 'Pemasukan' ? '+' : '-'} {formatRupiah(tx.nominal)}
                </span>
                {tx.bukti_foto_path && (
                  <div>
                    <a
                      href={tx.bukti_foto_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center text-[10px] text-[#435B48] font-bold hover:underline"
                    >
                      <ExternalLink className="h-3 w-3 mr-0.5" /> Bukti
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modals reuse */}
      <Modal
        isOpen={isTopUpOpen}
        onClose={() => setIsTopUpOpen(false)}
        title="Isi Saldo Jajan Santri"
        subtitle="Tambahkan saldo uang saku santri untuk transaksi di kantin pondok"
        maxWidth="md"
      >
        <form onSubmit={handleTopUpSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Nominal Top Up (Rp) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="10000"
              step="10000"
              required
              value={topUpNominal}
              onChange={(e) => setTopUpNominal(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base font-bold text-[#435B48] focus:border-[#435B48] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsTopUpOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="secondary"
              isLoading={isTopUpSubmitting}
            >
              Konfirmasi
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isLimitOpen}
        onClose={() => setIsLimitOpen(false)}
        title="Atur Limit Jajan Harian"
        subtitle="Batasi maksimal pengeluaran uang jajan santri per hari agar hemat"
        maxWidth="md"
      >
        <form onSubmit={handleLimitSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Batas Maksimal Harian (Rp) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="5000"
              step="5000"
              required
              value={limitNominal}
              onChange={(e) => setLimitNominal(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base font-bold text-[#435B48] focus:border-[#435B48] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsLimitOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="secondary"
              isLoading={isLimitSubmitting}
            >
              Simpan Limit
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

