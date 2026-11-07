import React, { useState, useEffect } from 'react';
import { BookOpen, Award, GraduationCap, Calendar, CheckCircle } from 'lucide-react';
import { useWaliSantri } from '../../contexts/WaliSantriContext';
import { tahfidzService } from '../../services/tahfidzService';
import { akademikService } from '../../services/akademikService';
import { TahfidzEvaluasi, NilaiAkademik } from '../../types/database.types';
import { calculateTotalJuz } from '../../utils/tahfidzCalculator';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export const WaliAkademikPage: React.FC = () => {
  const { selectedSantri } = useWaliSantri();
  const [tahfidzList, setTahfidzList] = useState<TahfidzEvaluasi[]>([]);
  const [nilaiPagiList, setNilaiPagiList] = useState<NilaiAkademik[]>([]);
  const [nilaiSiangList, setNilaiSiangList] = useState<NilaiAkademik[]>([]);
  const [activeTab, setActiveTab] = useState<'halaqoh' | 'pagi' | 'siang'>('halaqoh');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (selectedSantri) {
      loadAllData(selectedSantri.id);
    }
  }, [selectedSantri]);

  const loadAllData = async (santriId: string) => {
    try {
      setIsLoading(true);
      const [tahfidzData, nilaiPagiData, nilaiSiangData] = await Promise.all([
        tahfidzService.getTahfidzList({ santriId }).catch(() => []),
        akademikService.getNilaiList({ santriId, kategori: 'KBM Pagi' }).catch(() => []),
        akademikService.getNilaiList({ santriId, kategori: 'KBM Siang' }).catch(() => [])
      ]);
      setTahfidzList(tahfidzData);
      setNilaiPagiList(nilaiPagiData);
      setNilaiSiangList(nilaiSiangData);
    } catch (e) {
      console.error('Failed to load academic data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  if (!selectedSantri) {
    return <div className="py-12 text-center text-slate-400">Pilih santri terlebih dahulu.</div>;
  }

  // Capaian Halaqoh
  const totalJuz = calculateTotalJuz(tahfidzList);
  const hafalanPercent = Math.min(100, Math.round((totalJuz / 30) * 100));

  // Capaian KBM Pagi
  const avgPagi =
    nilaiPagiList.length > 0
      ? Math.round(
          nilaiPagiList.reduce((acc, c) => acc + (Number(c.nilai) || 0), 0) /
            nilaiPagiList.length
        )
      : 0;
  const evaluatedMapelPagi = new Set(nilaiPagiList.map((n) => n.mata_pelajaran)).size;
  const targetMapelPagi = 11;
  const pagiPercent = Math.min(
    100,
    Math.round((evaluatedMapelPagi / targetMapelPagi) * 100)
  );

  // Capaian KBM Siang
  const avgSiang =
    nilaiSiangList.length > 0
      ? Math.round(
          nilaiSiangList.reduce((acc, c) => acc + (Number(c.nilai) || 0), 0) /
            nilaiSiangList.length
        )
      : 0;
  const evaluatedMapelSiang = new Set(nilaiSiangList.map((n) => n.mata_pelajaran)).size;
  const isKelasAtas =
    selectedSantri?.kelas?.nama?.includes('9') ||
    selectedSantri?.kelas?.nama?.includes('10');
  const targetMapelSiang = isKelasAtas ? 11 : 10;
  const siangPercent = Math.min(
    100,
    Math.round((evaluatedMapelSiang / targetMapelSiang) * 100)
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-[#435B48]">Progres Akademik & Halaqoh</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Pantau capaian KBM Pagi (Sekolah), KBM Siang (Pondok), dan Halaqoh Al-Qur'an
        </p>
      </div>

      {/* Progress Card Dinamis Mengikuti Tab yang Diklik */}
      {activeTab === 'halaqoh' && (
        <div className="rounded-3xl bg-gradient-to-br from-[#435B48] to-[#2E3E32] p-5 text-white shadow-sm transition-all duration-300">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
              Capaian Target Halaqoh (Tahfidz)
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
      )}

      {activeTab === 'pagi' && (
        <div className="rounded-3xl bg-gradient-to-br from-[#1E3A8A] to-[#1E293B] p-5 text-white shadow-sm transition-all duration-300">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
              Capaian KBM Pagi (Sekolah Umum)
            </span>
            <span className="text-sm font-extrabold text-amber-300">
              {avgPagi > 0 ? `Rata-rata: ${avgPagi}` : 'Belum Ada Penilaian'}
            </span>
          </div>

          <div className="w-full bg-white/20 rounded-full h-2.5 overflow-hidden my-3">
            <div
              className="bg-sky-400 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${avgPagi > 0 ? avgPagi : pagiPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-white/80">
            <span>
              {evaluatedMapelPagi} / {targetMapelPagi} Mata Pelajaran ({pagiPercent}% Tuntas)
            </span>
            <span>{nilaiPagiList.length} Evaluasi Nilai</span>
          </div>
        </div>
      )}

      {activeTab === 'siang' && (
        <div className="rounded-3xl bg-gradient-to-br from-[#2D5A3C] to-[#1E3E2B] p-5 text-white shadow-sm transition-all duration-300">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
              Capaian KBM Siang (Pondok / Diniyah)
            </span>
            <span className="text-sm font-extrabold text-amber-300">
              {avgSiang > 0 ? `Rata-rata: ${avgSiang}` : 'Belum Ada Penilaian'}
            </span>
          </div>

          <div className="w-full bg-white/20 rounded-full h-2.5 overflow-hidden my-3">
            <div
              className="bg-emerald-400 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${avgSiang > 0 ? avgSiang : siangPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-white/80">
            <span>
              {evaluatedMapelSiang} / {targetMapelSiang} Mata Pelajaran ({siangPercent}% Tuntas)
            </span>
            <span>{nilaiSiangList.length} Evaluasi Nilai</span>
          </div>
        </div>
      )}

      {/* 3 Tabs Sesuai Spesifikasi */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2 scrollbar-none">
        <button
          onClick={() => setActiveTab('halaqoh')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'halaqoh'
              ? 'border-[#435B48] text-[#435B48]'
              : 'border-transparent text-slate-400'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Halaqoh Qur'an ({tahfidzList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('pagi')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'pagi'
              ? 'border-[#435B48] text-[#435B48]'
              : 'border-transparent text-slate-400'
          }`}
        >
          <GraduationCap className="h-4 w-4" />
          <span>KBM Pagi (Sekolah) ({nilaiPagiList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('siang')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'siang'
              ? 'border-[#435B48] text-[#435B48]'
              : 'border-transparent text-slate-400'
          }`}
        >
          <Award className="h-4 w-4" />
          <span>KBM Siang (Pondok) ({nilaiSiangList.length})</span>
        </button>
      </div>

      {/* Konten Tab 1: Halaqoh */}
      {activeTab === 'halaqoh' && (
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
                    <span>Penilai: {t.penilai?.name || 'Ustadz / Musyrif'}</span>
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
      )}

      {/* Konten Tab 2: KBM Pagi (Sekolah Umum) */}
      {activeTab === 'pagi' && (
        <div className="space-y-3">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">Memuat nilai KBM Pagi...</div>
          ) : nilaiPagiList.length === 0 ? (
            <Card className="py-12 text-center text-slate-400">
              <GraduationCap className="mx-auto h-10 w-10 text-slate-300 mb-2 stroke-1" />
              <p className="text-xs font-semibold">Belum ada penilaian KBM Pagi (Sekolah) tercatat.</p>
              <p className="text-[11px] text-slate-400 mt-1">
                Mata pelajaran: MTK, IPA, IPS, B. Inggris, B. Indo, TIK, SBM, PKN, PAI, B. Arab, SBQ.
              </p>
            </Card>
          ) : (
            nilaiPagiList.map((item) => (
              <Card key={item.id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700">
                      {item.mata_pelajaran}
                    </span>
                    {item.materi && (
                      <span className="text-xs text-slate-600 font-medium">
                        {item.materi}
                      </span>
                    )}
                  </div>
                  {item.catatan && (
                    <p className="text-xs text-slate-500 mt-1 italic">
                      "{item.catatan}"
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1.5">
                    <span>Penilai: {item.penilai?.name || 'Guru Pengampu'}</span>
                    <span>•</span>
                    <span>{formatDate(item.created_at)}</span>
                  </div>
                </div>

                <div className="text-right pl-3">
                  <div className="text-base font-extrabold text-[#435B48]">
                    {item.nilai}
                  </div>
                  <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    Predikat {item.predikat || 'A'}
                  </span>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Konten Tab 3: KBM Siang (Pondok / Diniyah) */}
      {activeTab === 'siang' && (
        <div className="space-y-3">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">Memuat nilai KBM Siang...</div>
          ) : nilaiSiangList.length === 0 ? (
            <Card className="py-12 text-center text-slate-400">
              <Award className="mx-auto h-10 w-10 text-slate-300 mb-2 stroke-1" />
              <p className="text-xs font-semibold">Belum ada penilaian KBM Siang (Pondok) tercatat.</p>
              <p className="text-[11px] text-slate-400 mt-1">
                Mata pelajaran: Tajwid, Akidah, Fiqih, Hadits, Sirah, Nahwu, Sorof, Ta'bir, Qiroah, Mahfudzot.
              </p>
            </Card>
          ) : (
            nilaiSiangList.map((item) => (
              <Card key={item.id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800">
                      {item.mata_pelajaran}
                    </span>
                    {item.materi && (
                      <span className="text-xs text-slate-600 font-medium">
                        {item.materi}
                      </span>
                    )}
                  </div>
                  {item.catatan && (
                    <p className="text-xs text-slate-500 mt-1 italic">
                      "{item.catatan}"
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1.5">
                    <span>Penilai: {item.penilai?.name || 'Ustadz Pengampu'}</span>
                    <span>•</span>
                    <span>{formatDate(item.created_at)}</span>
                  </div>
                </div>

                <div className="text-right pl-3">
                  <div className="text-base font-extrabold text-[#435B48]">
                    {item.nilai}
                  </div>
                  <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    Predikat {item.predikat || 'A'}
                  </span>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
};
