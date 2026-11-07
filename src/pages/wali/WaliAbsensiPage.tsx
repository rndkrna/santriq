import React, { useState, useEffect, useCallback } from 'react';
import { ClipboardList } from 'lucide-react';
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

          {/* Daftar Riwayat */}
          <Card className="p-0 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100">
              <p className="text-sm font-bold text-slate-700">Riwayat Absensi</p>
            </div>
            {absensiList.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <ClipboardList className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm font-semibold">Belum ada catatan absensi</p>
                <p className="text-xs mt-1">Data akan muncul setelah admin mencatat kehadiran</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {absensiList.map((a) => {
                  const cfg = STATUS_CONFIG[a.status as StatusAbsensi];
                  return (
                    <div key={a.id} className="flex items-center justify-between px-4 py-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-slate-800">
                            {formatTanggalIndo(a.tanggal)}
                          </p>
                          {(a.mata_pelajaran || a.keterangan?.includes('[Mapel:')) && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
                              📚 {a.mata_pelajaran || a.keterangan?.match(/\[Mapel:\s*(.*?)\]/)?.[1] || 'Mapel'}
                            </span>
                          )}
                        </div>
                        {a.keterangan && (
                          <p className="text-xs text-slate-400 mt-0.5">
                            {a.keterangan.replace(/\[Mapel:\s*.*?\]\s*/g, '')}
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
            )}
          </Card>
        </>
      )}
    </div>
  );
};
