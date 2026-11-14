import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  BookOpen,
  FileText,
  HeartPulse,
  Receipt,
  Calendar,
  Plus,
  Sliders,
  Megaphone,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  DoorOpen,
  Home,
  FileText as FileTextIcon,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useWaliSantri } from '../../contexts/WaliSantriContext';
import { useDialog } from '../../contexts/DialogContext';
import { tahfidzService } from '../../services/tahfidzService';
import { keuanganService } from '../../services/keuanganService';
import { perizinanService } from '../../services/perizinanService';
import { pengumumanService } from '../../services/pengumumanService';
import { pelanggaranService } from '../../services/pelanggaranService';
import {
  TahfidzEvaluasi,
  TransaksiKeuangan,
  Perizinan,
  Pengumuman,
} from '../../types/database.types';
import { calculateTotalJuz } from '../../utils/tahfidzCalculator';
import { formatRupiah, formatDate, formatShortDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const WaliDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { selectedSantri, refreshSantriList } = useWaliSantri();
  const { alert, toast } = useDialog();
  const navigate = useNavigate();

  const [tahfidzList, setTahfidzList] = useState<TahfidzEvaluasi[]>([]);
  const [recentTx, setRecentTx] = useState<TransaksiKeuangan[]>([]);
  const [recentIzin, setRecentIzin] = useState<Perizinan[]>([]);
  const [announcements, setAnnouncements] = useState<Pengumuman[]>([]);
  const [pelanggaranStats, setPelanggaranStats] = useState({ total: 0, pembinaan: 0 });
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
      loadSantriData(selectedSantri.id);
      setLimitNominal(selectedSantri.jajan_limit || 20000);
    }
  }, [selectedSantri]);

  const loadSantriData = async (santriId: string) => {
    try {
      setIsLoading(true);
      const [tData, txData, iData, pData, pelData] = await Promise.all([
        tahfidzService.getTahfidzList({ santriId }),
        keuanganService.getTransaksiList({ santriId }),
        perizinanService.getPerizinanList({ santriId }),
        pengumumanService.getPengumumanList('wali_santri'),
        pelanggaranService.getPelanggaranList({ santriId }).catch(() => []),
      ]);

      setTahfidzList(tData);
      setRecentTx(txData.slice(0, 3));
      setRecentIzin(iData.slice(0, 2));
      setAnnouncements(pData.slice(0, 3));
      setPelanggaranStats({
        total: pelData.length,
        pembinaan: pelData.filter((p) => p.status === 'Dalam Pembinaan').length,
      });
    } catch (e) {
      console.error('Failed to load wali dashboard:', e);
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
      if (selectedSantri) await loadSantriData(selectedSantri.id);
      toast('Top up saldo santri berhasil ditambahkan!', 'success');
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
        title: 'Gagal Mengubah Limit',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsLimitSubmitting(false);
    }
  };

  if (!selectedSantri) {
    return (
      <div className="py-20 text-center text-slate-400">
        <p className="text-sm font-semibold">Tidak ada data santri yang terhubung dengan akun Anda.</p>
        <p className="text-xs text-slate-400 mt-1">Silakan hubungi administrator pondok pesantren.</p>
      </div>
    );
  }

  const totalJuz = calculateTotalJuz(tahfidzList);
  const hafalanPercent = Math.min(100, Math.round((totalJuz / 30) * 100));

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs text-slate-400 font-medium">Assalamu'alaikum,</span>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            {user?.name}
          </h2>
        </div>
        <Badge variant="primary" size="md">
          Wali Santri
        </Badge>
      </div>

      {/* Santri Card Profile */}
      <div className="rounded-3xl bg-gradient-to-br from-[#435B48] to-[#2E3E32] p-5 text-white shadow-md relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-white/15 flex items-center justify-center font-extrabold text-xl shadow-inner">
              {selectedSantri.nama.charAt(0)}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Santri Bimbingan
              </span>
              <h3 className="text-lg font-bold text-white tracking-tight leading-snug">
                {selectedSantri.nama}
              </h3>
              <div className="flex items-center gap-2 text-xs text-white/80 mt-0.5">
                <span>{selectedSantri.kelas?.nama || 'Tanpa Kelas'}</span>
                <span>•</span>
                <span>{selectedSantri.asrama || 'Asrama'}</span>
              </div>
            </div>
          </div>

          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 border border-emerald-400/30">
            Aktif
          </span>
        </div>

        {/* Balance & Quick Actions */}
        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-white/70">Saldo Uang Jajan</p>
            <p className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
              {formatRupiah(selectedSantri.saldo_jajan)}
            </p>
            <p className="text-[11px] text-emerald-300 font-medium mt-0.5">
              Limit Harian: {formatRupiah(selectedSantri.jajan_limit)}
            </p>
          </div>

          <div className="flex flex-col gap-1.5 shrink-0">
            <button
              onClick={() => setIsTopUpOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-[#E67E22] hover:bg-[#D35400] text-white text-xs font-bold transition-colors shadow-sm flex items-center justify-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Isi Saldo</span>
            </button>
            <button
              onClick={() => setIsLimitOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/20 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1"
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Atur Limit</span>
            </button>
          </div>
        </div>
      </div>

      {/* Progress Hafalan Card */}
      <div
        onClick={() => navigate('/wali/akademik')}
        className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm cursor-pointer hover:border-[#435B48]/30 transition-all"
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#435B48]">
            <BookOpen className="h-4 w-4" />
            <span>Progress Hafalan Al-Qur'an</span>
          </div>
          <span className="text-xs font-extrabold text-[#435B48]">
            {totalJuz} <span className="font-normal text-slate-500">/ 30 Juz</span>
          </span>
        </div>

        <div className="w-full bg-emerald-200/50 rounded-full h-2 overflow-hidden mb-2">
          <div
            className="bg-[#435B48] h-2 rounded-full transition-all duration-500"
            style={{ width: `${hafalanPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>Tercapai: {hafalanPercent}% dari target 30 Juz</span>
          <span className="font-semibold text-[#E67E22] flex items-center gap-0.5">
            Rincian <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>

      {/* Quick Menu Grid (4 Utama) */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
          Menu Utama
        </h3>
        <div className="grid grid-cols-4 gap-2.5 text-center">
          {[
            { label: 'Akademik', path: '/wali/akademik', icon: BookOpen, color: 'text-emerald-700 bg-emerald-50' },
            { label: 'Keuangan', path: '/wali/keuangan', icon: Wallet, color: 'text-amber-700 bg-amber-50' },
            { label: 'Izin Santri', path: '/wali/izin', icon: FileText, color: 'text-sky-700 bg-sky-50' },
            { label: 'Kesehatan', path: '/wali/sehat', icon: HeartPulse, color: 'text-rose-700 bg-rose-50' },
          ].map((m, idx) => {
            const Icon = m.icon;
            return (
              <button
                key={idx}
                onClick={() => navigate(m.path)}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow transition-all active:scale-95"
              >
                <div className={`h-11 w-11 rounded-2xl flex items-center justify-center mb-1.5 ${m.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-slate-700 tracking-tight">{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Banner Status Kedisiplinan & Pelanggaran */}
        <div
          onClick={() => navigate('/wali/pelanggaran')}
          className="mt-3 p-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between cursor-pointer hover:bg-slate-50 hover:border-[#435B48]/30 transition-all active:scale-[0.99]"
        >
          <div className="flex items-center gap-3">
            <div
              className={`h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 ${
                pelanggaranStats.total > 0
                  ? 'bg-rose-50 text-rose-600 border border-rose-100'
                  : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
              }`}
            >
              {pelanggaranStats.total > 0 ? (
                <ShieldAlert className="h-5 w-5" />
              ) : (
                <ShieldCheck className="h-5 w-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-bold text-slate-800">Catatan Kedisiplinan & Pelanggaran</h4>
                {pelanggaranStats.pembinaan > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-amber-50 text-amber-700 font-bold border border-amber-200">
                    {pelanggaranStats.pembinaan} Pembinaan
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {pelanggaranStats.total === 0
                  ? 'Alhamdulillah, ananda menjaga adab & belum ada pelanggaran'
                  : `Tercatat ${pelanggaranStats.total} kasus pelanggaran • Klik untuk rincian`}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
        </div>
      </div>

      {/* Pengumuman Terbaru */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Pengumuman Pondok
          </h3>
          <button
            onClick={() => navigate('/wali/pengumuman')}
            className="text-[11px] font-bold text-[#E67E22] flex items-center gap-0.5 hover:underline"
          >
            Lihat Semua <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <div className="space-y-2.5">
          {announcements.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
              Belum ada pengumuman baru.
            </div>
          ) : (
            announcements.map((p) => (
              <div key={p.id} className="p-3.5 bg-white rounded-2xl border border-slate-100/80 shadow-sm border-l-4 border-l-[#E67E22]">
                <div className="flex items-center justify-between mb-1">
                  <Badge variant="warning" size="sm">
                    {p.kategori || 'Info'}
                  </Badge>
                  <span className="text-[11px] text-slate-400">
                    {formatShortDate(p.created_at)}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-800 line-clamp-1">{p.judul}</h4>
                <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                  {p.isi}
                </p>

                {/* Lampiran PDF / Flyer */}
                {p.file_url && (
                  <div className="mt-2 pt-2 border-t border-slate-100">
                    <a
                      href={p.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#435B48] bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors border border-emerald-200/60"
                    >
                      {p.file_type === 'pdf' ? (
                        <FileTextIcon className="h-3 w-3 text-rose-600" />
                      ) : (
                        <ImageIcon className="h-3 w-3 text-emerald-600" />
                      )}
                      <span>
                        {p.file_type === 'pdf' ? 'Buka Surat Edaran (PDF)' : 'Lihat Flyer'}
                      </span>
                      <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                    </a>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal Top Up Saldo Jajan */}
      <Modal
        isOpen={isTopUpOpen}
        onClose={() => setIsTopUpOpen(false)}
        title="Isi Saldo Jajan Santri"
        maxWidth="sm"
      >
        <form onSubmit={handleTopUpSubmit} className="space-y-4">
          <p className="text-xs text-slate-600">
            Tambahkan uang saku jajan untuk <strong>{selectedSantri.nama}</strong>.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Nominal Top Up (Rp)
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

          <div className="grid grid-cols-3 gap-2">
            {[50000, 100000, 200000].map((nom) => (
              <button
                key={nom}
                type="button"
                onClick={() => setTopUpNominal(nom)}
                className={`py-2 rounded-xl border text-xs font-bold transition-colors ${
                  topUpNominal === nom
                    ? 'bg-[#435B48] text-white border-[#435B48]'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                {formatRupiah(nom)}
              </button>
            ))}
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
              Konfirmasi Top Up
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Atur Limit Harian */}
      <Modal
        isOpen={isLimitOpen}
        onClose={() => setIsLimitOpen(false)}
        title="Atur Limit Jajan Harian"
        maxWidth="sm"
      >
        <form onSubmit={handleLimitSubmit} className="space-y-4">
          <p className="text-xs text-slate-600">
            Batasi pengeluaran maksimal jajan santri di kantin pesantren per hari.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Batas Maksimal Harian (Rp)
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

          <div className="grid grid-cols-3 gap-2">
            {[10000, 20000, 30000].map((nom) => (
              <button
                key={nom}
                type="button"
                onClick={() => setLimitNominal(nom)}
                className={`py-2 rounded-xl border text-xs font-bold transition-colors ${
                  limitNominal === nom
                    ? 'bg-[#435B48] text-white border-[#435B48]'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                {formatRupiah(nom)}
              </button>
            ))}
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

