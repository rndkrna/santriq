import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  DoorOpen,
  FileText,
  HeartPulse,
  Wallet,
  Calendar,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Megaphone,
  BookOpen,
  ClipboardList,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { santriService } from '../../services/santriService';
import { masterService } from '../../services/masterService';
import { keuanganService } from '../../services/keuanganService';
import { perizinanService } from '../../services/perizinanService';
import { kesehatanService } from '../../services/kesehatanService';
import { kalenderService } from '../../services/kalenderService';
import { pengumumanService } from '../../services/pengumumanService';
import { Pengumuman, TransaksiKeuangan } from '../../types/database.types';
import { formatRupiah, formatShortDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const AdminDashboardPage: React.FC = () => {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const isSuperAdmin = role === 'super_admin' || role === 'admin';
  const isGuru = role === 'guru';

  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSantri: 0,
    totalKelas: 0,
    activeIzin: 0,
    totalSakit: 0,
    totalSaldo: 0,
    totalEvent: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState<TransaksiKeuangan[]>([]);
  const [announcements, setAnnouncements] = useState<Pengumuman[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, [user, role]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);

      const [santriList, kelasList, izinList, sehatList, txList, eventsList, pengumumanList] =
        await Promise.all([
          santriService.getAllSantri(role || undefined, user?.id),
          masterService.getKelasList(),
          perizinanService.getPerizinanList({ role: role || undefined, currentUserId: user?.id }),
          kesehatanService.getKesehatanList({ role: role || undefined, currentUserId: user?.id }),
          keuanganService.getTransaksiList(),
          kalenderService.getEvents(),
          pengumumanService.getPengumumanList(role || undefined),
        ]);

      // Scoped stats
      const scopedKelas = !isSuperAdmin && user?.id
        ? kelasList.filter((k) => k.wali_kelas_id === user.id)
        : kelasList;

      const activeIzinCount = izinList.filter((i) => i.status === 'Disetujui').length;
      const sakitCount = sehatList.filter((s) => s.status === 'Dipantau').length;
      const totalSaldoSum = santriList.reduce(
        (acc, curr) => acc + (Number(curr.saldo_jajan) || 0),
        0
      );

      setStats({
        totalSantri: santriList.length,
        totalKelas: scopedKelas.length,
        activeIzin: activeIzinCount,
        totalSakit: sakitCount,
        totalSaldo: totalSaldoSum,
        totalEvent: eventsList.length,
      });

      setRecentTransactions(txList.slice(0, 5));
      setAnnouncements(pengumumanList.slice(0, 3));
    } catch (e) {
      console.error('Failed to load admin dashboard:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = isGuru
    ? [
        {
          label: 'Total Santri',
          value: stats.totalSantri.toString(),
          icon: Users,
          color: 'bg-emerald-50 text-emerald-700 border-emerald-100',
          iconBg: 'bg-emerald-600',
          path: '/admin/akademik',
        },
        {
          label: 'Ruang Kelas',
          value: stats.totalKelas.toString(),
          icon: DoorOpen,
          color: 'bg-amber-50 text-amber-700 border-amber-100',
          iconBg: 'bg-[#E67E22]',
          path: '/admin/akademik',
        },
        {
          label: 'Input Materi KBM',
          value: 'Pagi & Siang',
          icon: BookOpen,
          color: 'bg-blue-50 text-blue-700 border-blue-100',
          iconBg: 'bg-blue-600',
          path: '/admin/akademik',
        },
        {
          label: 'Absensi Santri',
          value: 'Per Mapel',
          icon: ClipboardList,
          color: 'bg-sky-50 text-sky-700 border-sky-100',
          iconBg: 'bg-sky-600',
          path: '/admin/absensi',
        },
        {
          label: 'Agenda Kegiatan',
          value: stats.totalEvent.toString(),
          icon: Calendar,
          color: 'bg-teal-50 text-teal-700 border-teal-100',
          iconBg: 'bg-teal-600',
          path: '/admin/kalender',
        },
      ]
    : [
        {
          label: isSuperAdmin ? 'Total Santri' : 'Santri Kelas',
          value: stats.totalSantri.toString(),
          icon: Users,
          color: 'bg-emerald-50 text-emerald-700 border-emerald-100',
          iconBg: 'bg-emerald-600',
          path: '/admin/santri',
        },
        {
          label: isSuperAdmin ? 'Total Kelas' : 'Kelas Diampu',
          value: stats.totalKelas.toString(),
          icon: DoorOpen,
          color: 'bg-amber-50 text-amber-700 border-amber-100',
          iconBg: 'bg-[#E67E22]',
          path: isSuperAdmin ? '/admin/kelas' : '/admin/santri',
        },
        {
          label: 'Izin Aktif',
          value: stats.activeIzin.toString(),
          icon: FileText,
          color: 'bg-sky-50 text-sky-700 border-sky-100',
          iconBg: 'bg-sky-600',
          path: '/admin/izin',
        },
        {
          label: 'Santri Dipantau Medis',
          value: stats.totalSakit.toString(),
          icon: HeartPulse,
          color: 'bg-rose-50 text-rose-700 border-rose-100',
          iconBg: 'bg-rose-600',
          path: '/admin/kesehatan',
        },
        ...(!isSuperAdmin
          ? []
          : [
              {
                label: 'Total Kas & Saldo',
                value: formatRupiah(stats.totalSaldo),
                icon: Wallet,
                color: 'bg-indigo-50 text-indigo-700 border-indigo-100',
                iconBg: 'bg-indigo-600',
                path: '/admin/keuangan',
              },
            ]),
        {
          label: 'Agenda Kegiatan',
          value: stats.totalEvent.toString(),
          icon: Calendar,
          color: 'bg-teal-50 text-teal-700 border-teal-100',
          iconBg: 'bg-teal-600',
          path: '/admin/kalender',
        },
      ];

  return (
    <div className="space-y-7">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#435B48] to-[#2E3E32] p-6 sm:p-8 text-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-200 font-semibold">
            {isGuru ? 'Portal Guru Pengampu' : 'Panel Informasi Terpadu'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Selamat Datang, {user?.name} 👋
          </h2>
          <p className="text-sm text-slate-200 mt-1 max-w-xl">
            {isSuperAdmin
              ? 'Kelola seluruh aktivitas pondok pesantren, manajemen santri, asrama, kelas, dan keuangan.'
              : isGuru
              ? 'Catat materi & capaian pembelajaran (KBM Pagi & Siang) serta lakukan absensi santri per mata pelajaran.'
              : 'Pantau kelas ampunan Anda, evaluasi setoran tahfidz, persetujuan izin, dan kesehatan santri.'}
          </p>
        </div>

        {isSuperAdmin && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="secondary"
              icon={<Megaphone className="h-4 w-4" />}
              onClick={() => navigate('/admin/pengumuman')}
            >
              Buat Pengumuman
            </Button>
            <Button
              variant="outline"
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => navigate('/admin/santri')}
            >
              Tambah Santri
            </Button>
          </div>
        )}

        {isGuru && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="secondary"
              icon={<BookOpen className="h-4 w-4" />}
              onClick={() => navigate('/admin/akademik')}
            >
              Input Materi KBM
            </Button>
            <Button
              variant="outline"
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
              icon={<ClipboardList className="h-4 w-4" />}
              onClick={() => navigate('/admin/absensi')}
            >
              Absensi Mapel
            </Button>
          </div>
        )}

        {!isSuperAdmin && !isGuru && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="secondary"
              icon={<ShieldAlert className="h-4 w-4" />}
              onClick={() => navigate('/admin/pelanggaran')}
            >
              Catat Pelanggaran
            </Button>
            <Button
              variant="outline"
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
              icon={<BookOpen className="h-4 w-4" />}
              onClick={() => navigate('/admin/akademik')}
            >
              Tahfidz & Nilai
            </Button>
          </div>
        )}
      </div>

      {/* Grid Statistik */}
      <div>
        <h3 className="text-base font-bold text-[#435B48] mb-4">Ringkasan Sistem</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {statCards.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                onClick={() => navigate(item.path)}
                className={`p-4 rounded-2xl border transition-all duration-200 hover:shadow-md cursor-pointer ${item.color}`}
              >
                <div
                  className={`h-9 w-9 rounded-xl flex items-center justify-center text-white mb-3 shadow-sm ${item.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-lg sm:text-xl font-extrabold tracking-tight">
                  {isLoading ? '...' : item.value}
                </div>
                <div className="text-xs font-semibold opacity-80 mt-0.5">{item.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions & Recent Feed */}
      <div className={`grid grid-cols-1 ${isSuperAdmin ? 'lg:grid-cols-3' : ''} gap-6`}>
        {/* Left 2 Cols: Recent Transactions (Super Admin only) */}
        {isSuperAdmin && (
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#435B48]">Transaksi Terkini</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/admin/keuangan')}
              >
                Lihat Semua
              </Button>
            </div>

            <Card className="p-0 overflow-hidden">
              {isLoading ? (
                <div className="p-8 text-center text-sm text-slate-400">Memuat transaksi...</div>
              ) : recentTransactions.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400">
                  Belum ada transaksi tercatat.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                            tx.jenis === 'Pemasukan'
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-rose-50 text-rose-600'
                          }`}
                        >
                          {tx.jenis === 'Pemasukan' ? (
                            <ArrowDownLeft className="h-5 w-5" />
                          ) : (
                            <ArrowUpRight className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-800">
                            {tx.santri?.nama || 'Santri'}
                          </h4>
                          <p className="text-xs text-slate-400">{tx.keterangan || tx.jenis}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`text-sm font-extrabold ${
                            tx.jenis === 'Pemasukan' ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {tx.jenis === 'Pemasukan' ? '+' : '-'} {formatRupiah(tx.nominal)}
                        </span>
                        <p className="text-[11px] text-slate-400">{formatShortDate(tx.created_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Pengumuman Terkini */}
        <div className={`space-y-4 ${!isSuperAdmin ? 'w-full' : ''}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#435B48]">Pengumuman</h3>
            {isSuperAdmin && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/admin/pengumuman')}
              >
                Kelola Semua
              </Button>
            )}
          </div>

          <div className="space-y-3">
            {announcements.length === 0 ? (
              <Card className="text-center py-8 text-xs text-slate-400">
                Tidak ada pengumuman aktif.
              </Card>
            ) : (
              announcements.map((p) => (
                <Card key={p.id} className="p-4 border-l-4 border-l-[#E67E22]">
                  <div className="flex items-center justify-between mb-1.5">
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
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

