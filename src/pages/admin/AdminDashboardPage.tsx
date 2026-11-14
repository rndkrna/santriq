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
          label: 'Jurnal Materi KBM',
          value: 'Pagi & Siang',
          icon: BookOpen,
          color: 'bg-blue-50 text-blue-700 border-blue-100',
          iconBg: 'bg-blue-600',
          path: '/admin/materi',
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
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <p className="text-sm text-slate-500">Selamat Datang,</p>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] tracking-tight">
          {isSuperAdmin ? 'Super Admin' : isGuru ? 'Guru Pengampu' : 'Wali Kelas'} {user?.name} 👋
        </h2>
      </div>

      {/* Grid Statistik — 2-col mobile, 3-col tablet, 6-col desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {statCards.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                onClick={() => navigate(item.path)}
                className="bg-white rounded-2xl border border-slate-100/80 shadow-sm p-4 transition-all duration-200 hover:shadow-md cursor-pointer flex flex-col"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm ${item.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-[#1E293B] tracking-tight">
                  {isLoading ? '...' : item.value}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{item.label}</div>
              </div>
            );
          })}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        {isSuperAdmin && (
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<Megaphone className="h-4 w-4" />}
              onClick={() => navigate('/admin/pengumuman')}
            >
              Buat Pengumuman
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => navigate('/admin/santri')}
            >
              Tambah Santri
            </Button>
          </>
        )}

        {isGuru && (
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<BookOpen className="h-4 w-4" />}
              onClick={() => navigate('/admin/materi')}
            >
              Jurnal Materi KBM
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<ClipboardList className="h-4 w-4" />}
              onClick={() => navigate('/admin/absensi')}
            >
              Absensi Mapel
            </Button>
          </>
        )}

        {!isSuperAdmin && !isGuru && (
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<ShieldAlert className="h-4 w-4" />}
              onClick={() => navigate('/admin/pelanggaran')}
            >
              Catat Pelanggaran
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<BookOpen className="h-4 w-4" />}
              onClick={() => navigate('/admin/akademik')}
            >
              Tahfidz & Nilai
            </Button>
          </>
        )}
      </div>

      {/* Aktivitas Terbaru & Pengumuman */}
      <div className={`grid grid-cols-1 ${isSuperAdmin ? 'lg:grid-cols-3' : ''} gap-6`}>
        {/* Transaksi Terkini (Super Admin only) */}
        {isSuperAdmin && (
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1E293B]">Aktivitas Terbaru</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/admin/keuangan')}
              >
                Lihat Semua
              </Button>
            </div>

            <div className="space-y-2.5">
              {isLoading ? (
                <div className="bg-white rounded-2xl border border-slate-100/80 shadow-sm p-8 text-center text-sm text-slate-400">Memuat transaksi...</div>
              ) : recentTransactions.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100/80 shadow-sm p-8 text-center text-sm text-slate-400">
                  Belum ada transaksi tercatat.
                </div>
              ) : (
                recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="bg-white rounded-2xl border border-slate-100/80 shadow-sm px-4 py-3.5 flex items-center justify-between hover:shadow-md transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                          tx.jenis === 'Pemasukan'
                            ? 'bg-emerald-100 text-emerald-600'
                            : 'bg-rose-100 text-rose-600'
                        }`}
                      >
                        {tx.jenis === 'Pemasukan' ? (
                          <ArrowDownLeft className="h-5 w-5" />
                        ) : (
                          <ArrowUpRight className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800">
                          {tx.keterangan || 'Transaksi Keuangan'}
                        </h4>
                        <p className="text-xs text-slate-500">{tx.santri?.nama || 'Santri'}</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">{formatShortDate(tx.created_at)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Pengumuman */}
        <div className={`space-y-3 ${!isSuperAdmin ? 'w-full' : ''}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#1E293B]">Pengumuman</h3>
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

          <div className="space-y-2.5">
            {announcements.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-100/80 shadow-sm text-center py-8 text-xs text-slate-400">
                Tidak ada pengumuman aktif.
              </div>
            ) : (
              announcements.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl border border-slate-100/80 shadow-sm p-4 border-l-4 border-l-[#E67E22]">
                  <div className="flex items-center justify-between mb-1.5">
                    <Badge variant="warning" size="sm">
                      {p.kategori || 'Info'}
                    </Badge>
                    <span className="text-[11px] text-slate-400">
                      {formatShortDate(p.created_at)}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-800 line-clamp-1">{p.judul}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                    {p.isi}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

