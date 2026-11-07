import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Wallet,
  FileText,
  HeartPulse,
  DoorOpen,
  Home,
  User,
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { santriService } from '../../services/santriService';
import { tahfidzService } from '../../services/tahfidzService';
import { keuanganService } from '../../services/keuanganService';
import { perizinanService } from '../../services/perizinanService';
import { kesehatanService } from '../../services/kesehatanService';
import {
  Santri,
  TahfidzEvaluasi,
  TransaksiKeuangan,
  Perizinan,
  KesehatanSantri,
} from '../../types/database.types';
import { calculateTotalJuz } from '../../utils/tahfidzCalculator';
import { formatRupiah, formatDate, formatDateTime } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const DetailSantriPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role } = useAuth();
  const { confirm, alert, prompt, toast } = useDialog();

  const [santri, setSantri] = useState<Santri | null>(null);
  const [activeTab, setActiveTab] = useState<'tahfidz' | 'keuangan' | 'izin' | 'sehat'>('tahfidz');
  const [isLoading, setIsLoading] = useState(true);

  // Lists
  const [tahfidzList, setTahfidzList] = useState<TahfidzEvaluasi[]>([]);
  const [keuanganList, setKeuanganList] = useState<TransaksiKeuangan[]>([]);
  const [izinList, setIzinList] = useState<Perizinan[]>([]);
  const [sehatList, setSehatList] = useState<KesehatanSantri[]>([]);

  useEffect(() => {
    if (id) {
      loadSantriDetails(id);
    }
  }, [id]);

  const loadSantriDetails = async (santriId: string) => {
    try {
      setIsLoading(true);
      const [santriData, tahfidzData, keuanganData, izinData, sehatData] = await Promise.all([
        santriService.getSantriById(santriId),
        tahfidzService.getTahfidzList({ santriId }),
        keuanganService.getTransaksiList({ santriId }),
        perizinanService.getPerizinanList({ santriId }),
        kesehatanService.getKesehatanList({ santriId }),
      ]);

      setSantri(santriData);
      setTahfidzList(tahfidzData);
      setKeuanganList(keuanganData);
      setIzinList(izinData);
      setSehatList(sehatData);
    } catch (e) {
      console.error('Failed to load santri details:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTahfidz = async (tahfidzId: string) => {
    const confirmed = await confirm({
      title: 'Hapus Evaluasi Setoran',
      message: 'Apakah Anda yakin ingin menghapus data evaluasi setoran ini?',
      confirmText: 'Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (confirmed) {
      try {
        await tahfidzService.deleteTahfidzEvaluasi(tahfidzId);
        setTahfidzList((prev) => prev.filter((t) => t.id !== tahfidzId));
        toast('Evaluasi setoran berhasil dihapus', 'info');
      } catch (err: any) {
        alert({
          title: 'Gagal Menghapus',
          message: err.message,
          type: 'error',
        });
      }
    }
  };

  const handleUpdateIzin = async (izinId: string, status: 'Disetujui' | 'Ditolak') => {
    let alasanTolak = '';
    if (status === 'Ditolak') {
      const promptRes = await prompt({
        title: 'Alasan Penolakan Izin',
        message: 'Masukkan alasan mengapa permohonan izin ini ditolak agar wali santri memahaminya:',
        placeholder: 'Contoh: Sedang dalam masa persiapan ujian pondok...',
        confirmText: 'Tolak Izin',
        cancelText: 'Batal',
      });
      if (promptRes === null) return;
      alasanTolak = promptRes;
    }
    try {
      await perizinanService.updateStatusPerizinan(izinId, status, alasanTolak);
      setIzinList((prev) =>
        prev.map((i) => (i.id === izinId ? { ...i, status, alasan_tolak: alasanTolak } : i))
      );
      toast(`Status izin diperbarui: ${status}`, status === 'Disetujui' ? 'success' : 'info');
    } catch (err: any) {
      alert({
        title: 'Gagal Memperbarui Izin',
        message: err.message,
        type: 'error',
      });
    }
  };

  if (isLoading) {
    return <div className="py-20 text-center text-sm text-slate-400">Memuat detail santri...</div>;
  }

  if (!santri) {
    return (
      <Card className="py-16 text-center text-slate-400">
        <p className="text-base font-bold text-slate-700">Data santri tidak ditemukan.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/admin/santri')}>
          Kembali ke Daftar Santri
        </Button>
      </Card>
    );
  }

  const totalJuzMemorized = calculateTotalJuz(tahfidzList);
  const hafalanProgressPercent = Math.min(100, Math.round((totalJuzMemorized / 30) * 100));

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/admin/santri')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#435B48] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Daftar Santri</span>
      </button>

      {/* Profile Overview Card */}
      <div className="rounded-3xl bg-gradient-to-r from-[#435B48] to-[#2E3E32] p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-white/15 backdrop-blur-sm text-white flex items-center justify-center font-extrabold text-2xl shadow-inner">
            {santri.nama.charAt(0)}
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
              Profil Terdaftar
            </span>
            <h2 className="text-2xl font-bold tracking-tight mt-0.5">{santri.nama}</h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-white/80 mt-1.5">
              <span className="flex items-center gap-1">
                <DoorOpen className="h-3.5 w-3.5" /> Kelas: {santri.kelas?.nama || '-'}
              </span>
              <span className="flex items-center gap-1">
                <Home className="h-3.5 w-3.5" /> Asrama: {santri.asrama || '-'}
              </span>
              <span className="flex items-center gap-1">
                <User className="h-3.5 w-3.5" /> Wali: {santri.wali_santri?.name || '-'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-white/10 rounded-2xl px-5 py-3 backdrop-blur-sm self-stretch sm:self-auto justify-around">
          <div>
            <p className="text-[11px] text-white/70">Saldo Jajan</p>
            <p className="text-lg font-bold text-white">{formatRupiah(santri.saldo_jajan)}</p>
          </div>
          <div className="h-8 w-[1px] bg-white/20" />
          <div>
            <p className="text-[11px] text-white/70">Progress Tahfidz</p>
            <p className="text-lg font-bold text-emerald-300">
              {totalJuzMemorized} <span className="text-xs text-white/70">/ 30 Juz</span>
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('tahfidz')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'tahfidz'
              ? 'border-[#435B48] text-[#435B48]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Tahfidz ({tahfidzList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('keuangan')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'keuangan'
              ? 'border-[#435B48] text-[#435B48]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Wallet className="h-4 w-4" />
          <span>Keuangan ({keuanganList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('izin')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'izin'
              ? 'border-[#435B48] text-[#435B48]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Izin ({izinList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('sehat')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'sehat'
              ? 'border-[#435B48] text-[#435B48]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <HeartPulse className="h-4 w-4" />
          <span>Kesehatan ({sehatList.length})</span>
        </button>
      </div>

      {/* Tab 1: Tahfidz */}
      {activeTab === 'tahfidz' && (
        <div className="space-y-4">
          <Card className="p-5 bg-emerald-50/50 border-emerald-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#435B48] uppercase tracking-wider">
                Akumulasi Hafalan Al-Qur'an
              </span>
              <span className="text-xs font-extrabold text-[#435B48]">
                {hafalanProgressPercent}% ({totalJuzMemorized} dari 30 Juz)
              </span>
            </div>
            <div className="w-full bg-emerald-200/50 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-[#435B48] h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${hafalanProgressPercent}%` }}
              />
            </div>
          </Card>

          <Card className="p-0 overflow-hidden">
            {tahfidzList.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-sm">
                Belum ada rekaman setoran hafalan untuk santri ini.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {tahfidzList.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900">{t.surah}</h4>
                        <span className="text-xs text-slate-400">• Ayat {t.ayat}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        <span>Penilai: {t.penilai?.name || 'Ustadz'}</span>
                        <span>•</span>
                        <span>{formatDate(t.created_at)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge
                        variant={
                          t.nilai === 'Mumtaz'
                            ? 'success'
                            : t.nilai === 'Jayyid Jiddan'
                            ? 'primary'
                            : 'warning'
                        }
                      >
                        {t.nilai}
                      </Badge>
                      <button
                        onClick={() => handleDeleteTahfidz(t.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                        title="Hapus setoran"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Tab 2: Keuangan */}
      {activeTab === 'keuangan' && (
        <Card className="p-0 overflow-hidden">
          {role === 'wali_kelas' ? (
            /* Khusus Wali Kelas: Hanya melihat nominal saldo jajan santri */
            <div className="p-6 text-center space-y-3">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-[#435B48] mx-auto flex items-center justify-center">
                <Wallet className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Saldo Uang Jajan Saat Ini
                </span>
                <p className="text-2xl font-extrabold text-[#435B48] mt-1">
                  {formatRupiah(santri.saldo_jajan)}
                </p>
              </div>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Wali Kelas memiliki wewenang memantau ketersediaan saldo uang jajan santri. Rincian riwayat mutasi kas dan pengeluaran dikelola langsung oleh Bendahara / Admin Utama.
              </p>
            </div>
          ) : keuanganList.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              Belum ada riwayat transaksi jajan untuk santri ini.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {keuanganList.map((tx) => (
                <div
                  key={tx.id}
                  className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
                >
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {tx.keterangan || tx.jenis}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {formatDateTime(tx.created_at)} • Dicatat oleh: {tx.admin?.name || 'Admin'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-sm font-extrabold ${
                        tx.jenis === 'Pemasukan' ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {tx.jenis === 'Pemasukan' ? '+' : '-'} {formatRupiah(tx.nominal)}
                    </span>
                    {tx.bukti_foto_path && (
                      <a
                        href={tx.bukti_foto_path}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 text-slate-400 hover:text-[#435B48]"
                        title="Lihat Bukti Foto"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Tab 3: Izin */}
      {activeTab === 'izin' && (
        <Card className="p-0 overflow-hidden">
          {izinList.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              Belum ada riwayat pengajuan perizinan untuk santri ini.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {izinList.map((i) => (
                <div
                  key={i.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{i.alasan}</h4>
                      <Badge
                        variant={
                          i.status === 'Disetujui'
                            ? 'success'
                            : i.status === 'Ditolak'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {i.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Rentang: {formatDate(i.tanggal_mulai)} s/d {formatDate(i.tanggal_selesai)}
                    </p>
                    {i.alasan_tolak && (
                      <p className="text-xs text-rose-600 mt-1">Alasan ditolak: {i.alasan_tolak}</p>
                    )}
                  </div>

                  {i.status === 'Menunggu' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleUpdateIzin(i.id, 'Disetujui')}
                      >
                        Setujui
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleUpdateIzin(i.id, 'Ditolak')}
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
      )}

      {/* Tab 4: Sehat */}
      {activeTab === 'sehat' && (
        <Card className="p-0 overflow-hidden">
          {sehatList.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              Tidak ada catatan riwayat kesehatan untuk santri ini.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {sehatList.map((s) => (
                <div
                  key={s.id}
                  className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{s.keluhan}</h4>
                      <Badge variant={s.status === 'Dipantau' ? 'danger' : 'success'}>
                        {s.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Tindakan: {s.tindakan || 'Istirahat di kamar / UKS'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Tanggal: {formatDate(s.tanggal)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

