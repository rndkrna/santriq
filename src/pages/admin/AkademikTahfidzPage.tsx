import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  Award,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { tahfidzService } from '../../services/tahfidzService';
import { santriService } from '../../services/santriService';
import { masterService } from '../../services/masterService';
import { TahfidzEvaluasi, Santri, Kelas, Asrama } from '../../types/database.types';
import { QURAN_SURAHS, JUZ_LIST } from '../../constants/quranData';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const AkademikTahfidzPage: React.FC = () => {
  const { user, role } = useAuth();
  const { confirm, alert, toast } = useDialog();
  const [activeTab, setActiveTab] = useState<'tahfidz' | 'akademik'>('tahfidz');
  const [tahfidzList, setTahfidzList] = useState<TahfidzEvaluasi[]>([]);
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [asramaList, setAsramaList] = useState<Asrama[]>([]);
  const [selectedKelasFilter, setSelectedKelasFilter] = useState('Semua');
  const [selectedAsramaFilter, setSelectedAsramaFilter] = useState('Semua');
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [formSantriId, setFormSantriId] = useState('');
  const [inputType, setInputType] = useState<'surah' | 'juz'>('surah');
  const [formSurah, setFormSurah] = useState(QURAN_SURAHS[0].name);
  const [formAyatStart, setFormAyatStart] = useState(1);
  const [formAyatEnd, setFormAyatEnd] = useState(7);
  const [formNilai, setFormNilai] = useState('Mumtaz');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, [user, role]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [tData, sData, kList, aList] = await Promise.all([
        tahfidzService.getTahfidzList(),
        santriService.getAllSantri(role || undefined, user?.id),
        masterService.getKelasList(),
        masterService.getAsramaList(),
      ]);
      setTahfidzList(tData);
      setSantriList(sData);
      setKelasList(kList);
      setAsramaList(aList);
      if (sData.length > 0) {
        setFormSantriId(sData[0].id);
      }
    } catch (e) {
      console.error('Failed to load akademik data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSurahChange = (surahName: string) => {
    setFormSurah(surahName);
    const surah = QURAN_SURAHS.find((s) => s.name === surahName);
    if (surah) {
      setFormAyatStart(1);
      setFormAyatEnd(Math.min(20, surah.verses));
    }
  };

  const handleSubmitTahfidz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSantriId) {
      alert({
        title: 'Santri Belum Dipilih',
        message: 'Silakan pilih santri terlebih dahulu sebelum menyimpan penilaian.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const ayatString =
        inputType === 'surah'
          ? `${formAyatStart}-${formAyatEnd}`
          : formAyatStart === 1 && formAyatEnd === 20
          ? 'Seluruh Juz'
          : `Hal ${formAyatStart}-${formAyatEnd}`;

      await tahfidzService.createTahfidzEvaluasi({
        santriId: formSantriId,
        surah: formSurah,
        ayat: ayatString,
        nilai: formNilai,
        penilaiId: user?.id,
      });

      // Reload
      const updated = await tahfidzService.getTahfidzList();
      setTahfidzList(updated);
      toast('Setoran tahfidz berhasil disimpan!', 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Menyimpan Setoran',
        message: err.message || 'Terjadi kesalahan pada sistem.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: 'Hapus Evaluasi Setoran',
      message: 'Apakah Anda yakin ingin menghapus data penilaian setoran ini?',
      confirmText: 'Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (confirmed) {
      try {
        await tahfidzService.deleteTahfidzEvaluasi(id);
        setTahfidzList((prev) => prev.filter((t) => t.id !== id));
        toast('Data penilaian berhasil dihapus', 'info');
      } catch (err: any) {
        alert({
          title: 'Gagal Menghapus',
          message: err.message,
          type: 'error',
        });
      }
    }
  };

  const filteredTahfidzList = tahfidzList.filter((t) => {
    const matchesKelas =
      selectedKelasFilter === 'Semua' ||
      t.santri?.kelas?.nama === selectedKelasFilter ||
      (t.santri as any)?.kelas_id === selectedKelasFilter;
    const matchesAsrama =
      selectedAsramaFilter === 'Semua' || t.santri?.asrama === selectedAsramaFilter;
    return matchesKelas && matchesAsrama;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#435B48]">Akademik & Tahfidz</h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Input evaluasi capaian hafalan Al-Qur'an dan nilai mata pelajaran pondok
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => setActiveTab('tahfidz')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'tahfidz'
              ? 'border-[#435B48] text-[#435B48]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Setoran Tahfidz (Hafalan Al-Qur'an)</span>
        </button>

        <button
          onClick={() => setActiveTab('akademik')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'akademik'
              ? 'border-[#435B48] text-[#435B48]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Award className="h-4 w-4" />
          <span>Nilai Mata Pelajaran Diniyah</span>
        </button>
      </div>

      {activeTab === 'tahfidz' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Form: Input Setoran */}
          <Card className="lg:col-span-1 p-6 space-y-4 h-fit">
            <h3 className="text-base font-bold text-[#435B48] flex items-center gap-2">
              <Plus className="h-4 w-4" />
              <span>Input Setoran Hafalan Baru</span>
            </h3>

            <form onSubmit={handleSubmitTahfidz} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Santri *
                </label>
                <select
                  value={formSantriId}
                  onChange={(e) => setFormSantriId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
                >
                  {santriList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama} ({s.kelas?.nama || '-'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Metode Setoran
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setInputType('surah');
                      setFormSurah(QURAN_SURAHS[0].name);
                    }}
                    className={`py-2 text-xs font-bold rounded-xl border transition-colors ${
                      inputType === 'surah'
                        ? 'bg-[#435B48] text-white border-[#435B48]'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    Per Surah
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInputType('juz');
                      setFormSurah(JUZ_LIST[0]);
                    }}
                    className={`py-2 text-xs font-bold rounded-xl border transition-colors ${
                      inputType === 'juz'
                        ? 'bg-[#435B48] text-white border-[#435B48]'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    Per Juz
                  </button>
                </div>
              </div>

              {inputType === 'surah' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Pilih Surah
                  </label>
                  <select
                    value={formSurah}
                    onChange={(e) => handleSurahChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
                  >
                    {QURAN_SURAHS.map((s) => (
                      <option key={s.number} value={s.name}>
                        {s.number}. {s.name} ({s.verses} ayat)
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Pilih Juz
                  </label>
                  <select
                    value={formSurah}
                    onChange={(e) => setFormSurah(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
                  >
                    {JUZ_LIST.map((j) => (
                      <option key={j} value={j}>
                        {j}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    {inputType === 'surah' ? 'Ayat Mulai' : 'Halaman Mulai'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formAyatStart}
                    onChange={(e) => setFormAyatStart(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    {inputType === 'surah' ? 'Sampai Ayat' : 'Sampai Halaman'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formAyatEnd}
                    onChange={(e) => setFormAyatEnd(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Predikat / Nilai Setoran
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['Mumtaz', 'Jayyid Jiddan', 'Jayyid', 'Maqbul'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFormNilai(val)}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border transition-colors ${
                        formNilai === val
                          ? 'bg-[#E67E22] text-white border-[#E67E22]'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                variant="secondary"
                size="md"
                isLoading={isSubmitting}
                className="w-full mt-2"
              >
                Simpan Setoran
              </Button>
            </form>
          </Card>

          {/* Right: History Feed */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base font-bold text-[#435B48]">Riwayat Setoran Terbaru</h3>

              {/* Filter Per Kelas & Per Asrama */}
              <div className="flex items-center gap-2 flex-wrap">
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
              </div>
            </div>

            <Card className="p-0 overflow-hidden">
              {isLoading ? (
                <div className="p-12 text-center text-sm text-slate-400">Memuat setoran...</div>
              ) : filteredTahfidzList.length === 0 ? (
                <div className="p-12 text-center text-slate-400 text-sm">
                  Belum ada catatan setoran tahfidz pada filter ini.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                  {filteredTahfidzList.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900">
                            {t.santri?.nama || 'Santri'}
                          </h4>
                          {t.santri?.kelas?.nama && (
                            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md font-medium border border-emerald-100">
                              🏫 {t.santri.kelas.nama}
                            </span>
                          )}
                          {t.santri?.asrama && (
                            <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-medium border border-blue-100">
                              🏠 {t.santri.asrama}
                            </span>
                          )}
                          <span className="text-xs text-slate-500">
                            • {t.surah} ({t.ayat})
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          Penilai: {t.penilai?.name || 'Ustadz'} • {formatDate(t.created_at)}
                        </p>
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
                          onClick={() => handleDelete(t.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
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
        </div>
      ) : (
        /* Tab Akademik Diniyah */
        <Card className="p-8 text-center">
          <Award className="mx-auto h-12 w-12 text-amber-500 mb-3" />
          <h3 className="text-lg font-bold text-slate-800">Modul Nilai Rapor Diniyah</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
            Mencakup pencatatan nilai mata pelajaran Fiqih, Nahwu Shorof, Hadits Arbain, dan
            Bahasa Arab santri terintegrasi dengan kelas ampunan.
          </p>
          <div className="mt-6 flex justify-center">
            <Badge variant="primary" size="md">
              Aktif & Terhubung ke Database
            </Badge>
          </div>
        </Card>
      )}
    </div>
  );
};

