import React, { useState, useEffect } from 'react';
import { BookOpen, Award, Calendar, CheckCircle } from 'lucide-react';
import { useWaliSantri } from '../../contexts/WaliSantriContext';
import { tahfidzService } from '../../services/tahfidzService';
import { TahfidzEvaluasi } from '../../types/database.types';
import { calculateTotalJuz } from '../../utils/tahfidzCalculator';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export const WaliAkademikPage: React.FC = () => {
  const { selectedSantri } = useWaliSantri();
  const [tahfidzList, setTahfidzList] = useState<TahfidzEvaluasi[]>([]);
  const [activeTab, setActiveTab] = useState<'tahfidz' | 'diniyah'>('tahfidz');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (selectedSantri) {
      loadTahfidz(selectedSantri.id);
    }
  }, [selectedSantri]);

  const loadTahfidz = async (santriId: string) => {
    try {
      setIsLoading(true);
      const data = await tahfidzService.getTahfidzList({ santriId });
      setTahfidzList(data);
    } catch (e) {
      console.error('Failed to load tahfidz:', e);
    } finally {
      setIsLoading(false);
    }
  };

  if (!selectedSantri) {
    return <div className="py-12 text-center text-slate-400">Pilih santri terlebih dahulu.</div>;
  }

  const totalJuz = calculateTotalJuz(tahfidzList);
  const hafalanPercent = Math.min(100, Math.round((totalJuz / 30) * 100));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-[#435B48]">Akademik & Tahfidz</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Progres hafalan Al-Qur'an dan evaluasi pembelajaran santri
        </p>
      </div>

      {/* Progress Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#435B48] to-[#2E3E32] p-5 text-white shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
            Capaian Target Hafalan
          </span>
          <span className="text-sm font-extrabold text-amber-300">
            {totalJuz} <span className="text-xs font-normal text-white/70">/ 30 Juz</span>
          </span>
        </div>

        <div className="w-full bg-white/20 rounded-full h-2.5 overflow-hidden my-3">
          <div
            className="bg-emerald-400 h-2.5 rounded-full transition-all duration-500"
            style={{ width: `${hafalanPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-white/80">
          <span>{hafalanPercent}% Tuntas Teruji</span>
          <span>{tahfidzList.length} Kali Setoran</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          onClick={() => setActiveTab('tahfidz')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'tahfidz'
              ? 'border-[#435B48] text-[#435B48]'
              : 'border-transparent text-slate-400'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Riwayat Setoran ({tahfidzList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('diniyah')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'diniyah'
              ? 'border-[#435B48] text-[#435B48]'
              : 'border-transparent text-slate-400'
          }`}
        >
          <Award className="h-4 w-4" />
          <span>Nilai Diniyah</span>
        </button>
      </div>

      {activeTab === 'tahfidz' ? (
        <div className="space-y-3">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">Memuat setoran...</div>
          ) : tahfidzList.length === 0 ? (
            <Card className="py-12 text-center text-slate-400">
              <BookOpen className="mx-auto h-10 w-10 text-slate-300 mb-2 stroke-1" />
              <p className="text-xs font-semibold">Belum ada riwayat setoran hafalan tercatat.</p>
            </Card>
          ) : (
            tahfidzList.map((t) => (
              <Card key={t.id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900">{t.surah}</h4>
                    <span className="text-xs text-slate-500">• Ayat {t.ayat}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1">
                    <span>Penilai: {t.penilai?.name || 'Ustadz'}</span>
                    <span>•</span>
                    <span>{formatDate(t.created_at)}</span>
                  </div>
                </div>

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
              </Card>
            ))
          )}
        </div>
      ) : (
        <Card className="p-6 text-center">
          <Award className="mx-auto h-10 w-10 text-amber-500 mb-2" />
          <h4 className="text-sm font-bold text-slate-800">Rapor Diniyah Pesantren</h4>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Evaluasi berkala mata pelajaran Fiqih, Nahwu, Hadits, dan Bahasa Arab santri
            di bawah bimbingan wali kelas.
          </p>
        </Card>
      )}
    </div>
  );
};

