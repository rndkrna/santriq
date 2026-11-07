import React, { useState, useEffect, useCallback } from 'react';
import { ClipboardList, Calendar, BookOpen } from 'lucide-react';
import { useWaliSantri } from '../../contexts/WaliSantriContext';
import { absensiService } from '../../services/absensiService';
import { Absensi } from '../../types/database.types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

type StatusAbsensi = 'Hadir' | 'Sakit' | 'Izin' | 'Alpha';

const STATUS_CONFIG: Record<
  StatusAbsensi,
  {
    label: string;
    badgeVariant: 'success' | 'warning' | 'info' | 'danger';
    emoji: string;
    calColor: string;
    summaryBg: string;
    summaryText: string;
  }
> = {
  Hadir: {
    label: 'Hadir',
    badgeVariant: 'success',
    emoji: '✅',
    calColor: 'bg-emerald-100 text-emerald-700',
    summaryBg: 'bg-emerald-50',
    summaryText: 'text-emerald-700',
  },
  Sakit: {
    label: 'Sakit',
    badgeVariant: 'warning',
    emoji: '🤒',
    calColor: 'bg-amber-100 text-amber-700',
    summaryBg: 'bg-amber-50',
    summaryText: 'text-amber-700',
  },
  Izin: {
    label: 'Izin',
    badgeVariant: 'info',
    emoji: '📝',
    calColor: 'bg-sky-100 text-sky-700',
    summaryBg: 'bg-sky-50',
    summaryText: 'text-sky-700',
  },
  Alpha: {
    label: 'Alpha',
    badgeVariant: 'danger',
    emoji: '❌',
    calColor: 'bg-rose-100 text-rose-700',
    summaryBg: 'bg-rose-50',
    summaryText: 'text-rose-700',
  },
};

function getThisMonthString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getDaysInMonth(bulan: string): number {
  const [y, m] = bulan.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

function getFirstDayOfMonth(bulan: string): number {
  const [y, m] = bulan.split('-').map(Number);
  return new Date(y, m - 1, 1).getDay();
}

function formatTanggalIndo(tanggal: string): string {
  const bulanNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const [y, m, d] = tanggal.split('-').map(Number);
  return `${d} ${bulanNames[m - 1]} ${y}`;
}

function getNamaHariIndo(tanggal: string): string {
  const hariNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const [y, m, d] = tanggal.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return hariNames[date.getDay()] || 'Hari';
}

function formatMonthIndo(bulan: string): string {
  const bulanNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const [y, m] = bulan.split('-').map(Number);
  return `${bulanNames[m - 1]} ${y}`;
}

export const WaliAbsensiPage: React.FC = () => {
  const { selectedSantri } = useWaliSantri();
  const [bulan, setBulan] = useState(getThisMonthString());
  const [absensiList, setAbsensiList] = useState<Absensi[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadData = useCallback(async () => {
    if (!selectedSantri) return;
    setIsLoading(true);
    try {
      const data = await absensiService.getAbsensiSantri(selectedSantri.id, bulan);
      setAbsensiList(data);
    } catch (e) {
      console.error('Gagal memuat absensi:', e);
    } finally {
      setIsLoading(false);
    }
  }, [selectedSantri, bulan]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Kalender
  const daysInMonth = getDaysInMonth(bulan);
  const firstDay = getFirstDayOfMonth(bulan);
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  const absensiByDay: Record<number, Absensi> = {};
  absensiList.forEach((a) => {
    const day = parseInt(a.tanggal.split('-')[2]);
    absensiByDay[day] = a;
  });

  // Summary
  const summary = absensiList.reduce(
    (acc, a) => {
      acc[a.status as StatusAbsensi] = (acc[a.status as StatusAbsensi] || 0) + 1;
      return acc;
    },
    { Hadir: 0, Sakit: 0, Izin: 0, Alpha: 0 } as Record<StatusAbsensi, number>
  );
  const total = absensiList.length;
  const persentase = total > 0 ? Math.round((summary.Hadir / total) * 100) : 0;

  if (!selectedSantri) {
    return (
      <div className="text-center py-16 text-slate-400">
        <ClipboardList className="h-10 w-10 mx-auto mb-3 opacity-30" />
        <p className="font-semibold text-sm">Tidak ada data santri</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-2xl bg-[#435B48]/10 flex items-center justify-center">
          <ClipboardList className="h-5 w-5 text-[#435B48]" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800">Absensi Santri</h1>
          <p className="text-xs text-slate-500">{selectedSantri.nama}</p>
        </div>
      </div>

      {/* Filter Bulan */}
      <Card className="p-4">
        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Pilih Bulan</label>
        <input
          type="month"
          value={bulan}
          onChange={(e) => setBulan(e.target.value)}
          className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#435B48]/30 focus:border-[#435B48]"
        />
      </Card>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin h-8 w-8 border-b-2 border-[#435B48] rounded-full" />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(STATUS_CONFIG) as StatusAbsensi[]).map((s) => {
              const cfg = STATUS_CONFIG[s];
              return (
                <div key={s} className={`${cfg.summaryBg} rounded-2xl p-4`}>
                  <p className={`text-2xl font-bold ${cfg.summaryText}`}>{summary[s]}</p>
                  <p className={`text-xs font-semibold mt-0.5 ${cfg.summaryText} opacity-80`}>
                    {cfg.emoji} {cfg.label}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Persentase Kehadiran */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-slate-700">Persentase Kehadiran</span>
              <span
                className={`text-lg font-bold ${
                  persentase >= 80
                    ? 'text-emerald-600'
                    : persentase >= 60
                    ? 'text-amber-600'
                    : 'text-rose-600'
                }`}
              >
                {persentase}%
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  persentase >= 80
                    ? 'bg-emerald-500'
                    : persentase >= 60
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${persentase}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 mt-1.5">Total {total} hari tercatat dari {daysInMonth} hari bulan ini</p>
          </Card>

          {/* Kalender Visual */}
          <Card className="p-4">
            <h3 className="text-sm font-bold text-slate-700 mb-3">
              Kalender — {formatMonthIndo(bulan)}
            </h3>
            <div className="grid grid-cols-7 gap-1">
              {dayNames.map((d) => (
                <div key={d} className="text-center text-xs font-bold text-slate-400 py-1">
                  {d}
                </div>
              ))}
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const absensi = absensiByDay[day];
                const cfg = absensi ? STATUS_CONFIG[absensi.status as StatusAbsensi] : null;
                return (
                  <div
                    key={day}
                    className={`text-center text-xs py-1.5 rounded-lg font-semibold ${
                      cfg ? cfg.calColor : 'text-slate-300'
                    }`}
                    title={
                      absensi
                        ? `${absensi.status}${absensi.keterangan ? ': ' + absensi.keterangan : ''}`
                        : ''
                    }
                  >
                    {day}
                  </div>
                );
              })}
            </div>
            {/* Legend */}
            <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-slate-100">
              {(Object.keys(STATUS_CONFIG) as StatusAbsensi[]).map((s) => {
                const cfg = STATUS_CONFIG[s];
                return (
                  <div key={s} className="flex items-center gap-1.5 text-xs text-slate-500">
                    <span className={`inline-block w-3 h-3 rounded-full ${cfg.calColor}`} />
                    {cfg.label}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Daftar Riwayat Harian Per Mata Pelajaran */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <p className="text-sm font-bold text-slate-700">Rincian Kehadiran Per Mata Pelajaran</p>
              <span className="text-xs text-slate-400">Total {absensiList.length} Sesi Pertemuan</span>
            </div>

            {absensiList.length === 0 ? (
              <Card className="text-center py-10 text-slate-400">
                <ClipboardList className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm font-semibold">Belum ada catatan absensi</p>
                <p className="text-xs mt-1">Data akan muncul setelah ustadz/guru mencatat kehadiran</p>
              </Card>
            ) : (
              (() => {
                // Kelompokkan per tanggal
                const dateGroups: Record<string, Absensi[]> = {};
                absensiList.forEach((a) => {
                  if (!dateGroups[a.tanggal]) dateGroups[a.tanggal] = [];
                  dateGroups[a.tanggal].push(a);
                });
                const sortedDates = Object.keys(dateGroups).sort((a, b) => b.localeCompare(a));

                return (
                  <div className="space-y-3">
                    {sortedDates.map((tgl) => {
                      const items = dateGroups[tgl];
                      return (
                        <div
                          key={tgl}
                          className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3.5 space-y-2.5"
                        >
                          {/* Label Hari */}
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-[#435B48]" />
                              <span className="text-xs font-bold text-slate-800">
                                Hari {getNamaHariIndo(tgl)}, {formatTanggalIndo(tgl)}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {items.length} Mapel
                            </span>
                          </div>

                          {/* Sesi Mata Pelajaran */}
                          <div className="grid grid-cols-1 gap-2">
                            {items.map((a) => {
                              const cfg = STATUS_CONFIG[a.status as StatusAbsensi];
                              const mapelName =
                                a.mata_pelajaran ||
                                a.keterangan?.match(/\[Mapel:\s*(.*?)\]/)?.[1] ||
                                'Umum';
                              const cleanKet = a.keterangan
                                ? a.keterangan.replace(/\[Mapel:\s*.*?\]\s*/g, '').trim()
                                : '';

                              return (
                                <div
                                  key={a.id}
                                  className="flex items-center justify-between p-2.5 bg-slate-50/70 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors"
                                >
                                  <div className="min-w-0 pr-2">
                                    <div className="flex items-center gap-1.5">
                                      <BookOpen className="h-3.5 w-3.5 text-[#435B48] shrink-0" />
                                      <span className="text-xs font-bold text-slate-800 truncate">
                                        Mata Pelajaran {mapelName}
                                      </span>
                                    </div>
                                    {cleanKet && (
                                      <p className="text-[11px] text-slate-400 mt-0.5 truncate pl-5">
                                        {cleanKet}
                                      </p>
                                    )}
                                  </div>

                                  <Badge variant={cfg?.badgeVariant || 'neutral'}>
                                    {cfg?.emoji} {a.status}
                                  </Badge>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()
            )}
          </div>
        </>
      )}
    </div>
  );
};
