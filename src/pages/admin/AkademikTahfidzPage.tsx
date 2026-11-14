import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  Award,
  GraduationCap,
  Sun,
  Moon,
  Filter,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { tahfidzService } from '../../services/tahfidzService';
import { santriService } from '../../services/santriService';
import { masterService } from '../../services/masterService';
import { akademikService } from '../../services/akademikService';
import { TahfidzEvaluasi, NilaiAkademik, Santri, Kelas, Asrama } from '../../types/database.types';
import { QURAN_SURAHS, JUZ_LIST } from '../../constants/quranData';
import { getMapelByKelas } from '../../constants/kurikulumData';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const AkademikTahfidzPage: React.FC = () => {
  const { user, role } = useAuth();
  const { confirm, alert, toast } = useDialog();

  // Tab utama: 'pelajaran' (Pencapaian Pelajaran Sekolah & Pondok) | 'halaqoh' (Setoran Al-Qur'an)
  const [activeTab, setActiveTab] = useState<'pelajaran' | 'halaqoh'>('pelajaran');

  // Master Data
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [asramaList, setAsramaList] = useState<Asrama[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter Global untuk Riwayat
  const [selectedKelasFilter, setSelectedKelasFilter] = useState('Semua');
  const [selectedAsramaFilter, setSelectedAsramaFilter] = useState('Semua');
  const [filterKategoriPel, setFilterKategoriPel] = useState<'Semua' | 'KBM Pagi' | 'KBM Siang'>('Semua');

  // Data List
  const [tahfidzList, setTahfidzList] = useState<TahfidzEvaluasi[]>([]);
  const [nilaiList, setNilaiList] = useState<NilaiAkademik[]>([]);

  // Form State - Pencapaian Pelajaran (Digabung Satu Form dengan pilihan Kategori)
  const [formPelSantriId, setFormPelSantriId] = useState('');
  const [formPelKategori, setFormPelKategori] = useState<'KBM Pagi' | 'KBM Siang'>('KBM Pagi');
  const [formMapel, setFormMapel] = useState('');
  const [formNilaiAngka, setFormNilaiAngka] = useState<number>(85);
  const [formPredikat, setFormPredikat] = useState('A');
  const [formMateri, setFormMateri] = useState('');
  const [formCatatan, setFormCatatan] = useState('');
  const [isSubmittingPel, setIsSubmittingPel] = useState(false);

  // Form State - Halaqoh / Tahfidz
  const [formHalaqohSantriId, setFormHalaqohSantriId] = useState('');
  const [inputType, setInputType] = useState<'surah' | 'juz'>('surah');
  const [formSurah, setFormSurah] = useState(QURAN_SURAHS[0].name);
  const [formAyatStart, setFormAyatStart] = useState(1);
  const [formAyatEnd, setFormAyatEnd] = useState(7);
  const [formNilaiHalaqoh, setFormNilaiHalaqoh] = useState('Mumtaz');
  const [isSubmittingHalaqoh, setIsSubmittingHalaqoh] = useState(false);

  useEffect(() => {
    loadData();
  }, [user, role]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [tData, nData, sData, kList, aList] = await Promise.all([
        tahfidzService.getTahfidzList(),
        akademikService.getNilaiList(),
        santriService.getAllSantri(role || undefined, user?.id),
        masterService.getKelasList(),
        masterService.getAsramaList(),
      ]);
      setTahfidzList(tData);
      setNilaiList(nData);
      setSantriList(sData);
      setKelasList(kList);
      setAsramaList(aList);

      if (sData.length > 0) {
        setFormHalaqohSantriId(sData[0].id);
        setFormPelSantriId(sData[0].id);
      }
    } catch (e) {
      console.error('Failed to load akademik data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper mendapatkan nama kelas dari santri yang dipilih di Form Pelajaran
  const selectedPelSantri = santriList.find((s) => s.id === formPelSantriId);
  const pelSantriKelasNama = selectedPelSantri?.kelas?.nama || 'Kelas 7 A';

  // Daftar mata pelajaran dinamis berdasarkan kelas santri & kategori (KBM Pagi / KBM Siang)
  const availableMapelList = getMapelByKelas(pelSantriKelasNama, formPelKategori);

  // Reset formMapel jika kategori atau santri berganti
  useEffect(() => {
    if (availableMapelList.length > 0 && (!formMapel || !availableMapelList.includes(formMapel))) {
      setFormMapel(availableMapelList[0]);
    }
  }, [availableMapelList, formPelKategori, formPelSantriId]);

  // Submit Form Pencapaian Pelajaran (KBM Pagi / KBM Siang di satu form)
  const handleSubmitPelajaran = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPelSantriId) {
      alert({
        title: 'Santri Belum Dipilih',
        message: 'Silakan pilih santri terlebih dahulu.',
        type: 'warning',
      });
      return;
    }
    if (!formMapel) {
      alert({
        title: 'Mata Pelajaran Kosong',
        message: 'Silakan pilih mata pelajaran yang diajarkan.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmittingPel(true);
      await akademikService.createNilai({
        santriId: formPelSantriId,
        kategori: formPelKategori,
        mataPelajaran: formMapel,
        nilai: Number(formNilaiAngka) || 0,
        predikat: formPredikat,
        materi: formMateri.trim() || undefined,
        catatan: formCatatan.trim() || undefined,
        penilaiId: user?.id,
      });

      const updated = await akademikService.getNilaiList();
      setNilaiList(updated);
      setFormMateri('');
      setFormCatatan('');
      toast(`Pencapaian pelajaran ${formMapel} (${formPelKategori}) berhasil disimpan!`, 'success');
    } catch (err: any) {
      alert({
        title: 'Tabel Belum Siap di Supabase',
        message: err.message?.includes('schema cache') || err.message?.includes('nilai_akademik')
          ? 'Tabel nilai_akademik belum dibuat di Supabase. Silakan jalankan file akademik_schema.sql di SQL Editor Supabase.'
          : err.message,
        type: 'error',
      });
    } finally {
      setIsSubmittingPel(false);
    }
  };

  // Submit Halaqoh (Tahfidz)
  const handleSubmitTahfidz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formHalaqohSantriId) {
      alert({
        title: 'Santri Belum Dipilih',
        message: 'Silakan pilih santri terlebih dahulu.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmittingHalaqoh(true);
      const ayatString =
        inputType === 'surah'
          ? `${formAyatStart}-${formAyatEnd}`
          : formAyatStart === 1 && formAyatEnd === 20
          ? 'Seluruh Juz'
          : `Hal ${formAyatStart}-${formAyatEnd}`;

      await tahfidzService.createTahfidzEvaluasi({
        santriId: formHalaqohSantriId,
        surah: formSurah,
        ayat: ayatString,
        nilai: formNilaiHalaqoh,
        penilaiId: user?.id,
      });

      const updated = await tahfidzService.getTahfidzList();
      setTahfidzList(updated);
      toast('Setoran Halaqoh Al-Qur\'an berhasil disimpan!', 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Menyimpan Setoran',
        message: err.message || 'Terjadi kesalahan pada sistem.',
        type: 'error',
      });
    } finally {
      setIsSubmittingHalaqoh(false);
    }
  };

  const handleDeleteNilai = async (id: string) => {
    const confirmed = await confirm({
      title: 'Hapus Nilai Pelajaran',
      message: 'Apakah Anda yakin ingin menghapus data pencapaian mata pelajaran ini?',
      confirmText: 'Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (confirmed) {
      try {
        await akademikService.deleteNilai(id);
        setNilaiList((prev) => prev.filter((n) => n.id !== id));
        toast('Nilai pelajaran berhasil dihapus', 'info');
      } catch (err: any) {
        alert({ title: 'Gagal Menghapus', message: err.message, type: 'error' });
      }
    }
  };

  const handleDeleteTahfidz = async (id: string) => {
    const confirmed = await confirm({
      title: 'Hapus Setoran Halaqoh',
      message: 'Apakah Anda yakin ingin menghapus data evaluasi setoran ini?',
      confirmText: 'Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (confirmed) {
      try {
        await tahfidzService.deleteTahfidzEvaluasi(id);
        setTahfidzList((prev) => prev.filter((t) => t.id !== id));
        toast('Data setoran berhasil dihapus', 'info');
      } catch (err: any) {
        alert({ title: 'Gagal Menghapus', message: err.message, type: 'error' });
      }
    }
  };

  // Filter Nilai Pelajaran
  const filteredPelajaranList = nilaiList.filter((n) => {
    const matchesKategori =
      filterKategoriPel === 'Semua' || n.kategori === filterKategoriPel;
    const matchesKelas =
      selectedKelasFilter === 'Semua' ||
      n.santri?.kelas?.nama === selectedKelasFilter ||
      (n.santri as any)?.kelas_id === selectedKelasFilter;
    const matchesAsrama =
      selectedAsramaFilter === 'Semua' || n.santri?.asrama === selectedAsramaFilter;
    return matchesKategori && matchesKelas && matchesAsrama;
  });

  // Filter Setoran Halaqoh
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
        <h2 className="text-xl font-bold text-slate-900">
          Akademik & Tahfidz
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Pencatatan nilai kurikulum Sekolah & Pondok serta monitoring setoran Al-Qur'an santri
        </p>
      </div>

      {/* Tab Navigation: Pelajaran vs Halaqoh */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('pelajaran')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'pelajaran'
              ? 'bg-[#435B48] text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5" />
          <span>Pencapaian Pelajaran</span>
        </button>

        <button
          onClick={() => setActiveTab('halaqoh')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'halaqoh'
              ? 'bg-[#435B48] text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Halaqoh Al-Qur'an</span>
        </button>
      </div>

      {/* TAB 1: PENCAPAIAN PELAJARAN (DIGABUNG SATU FORM DENGAN KATEGORI) */}
      {activeTab === 'pelajaran' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Input Satu Tempat */}
          <div className="lg:col-span-1 p-6 space-y-4 h-fit bg-white rounded-2xl border border-slate-100/80 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#435B48] flex items-center gap-2">
                <Plus className="h-4 w-4" />
                <span>Input Nilai Pelajaran</span>
              </h3>
              <Badge variant={formPelKategori === 'KBM Pagi' ? 'warning' : 'primary'}>
                {formPelKategori === 'KBM Pagi' ? 'Sekolah' : 'Pondok'}
              </Badge>
            </div>

            <form onSubmit={handleSubmitPelajaran} className="space-y-4">
              {/* Pilihan Kategori: KBM Pagi (Sekolah) / KBM Siang (Pondok) */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Kategori Pelajaran *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormPelKategori('KBM Pagi')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-xl border transition-all ${
                      formPelKategori === 'KBM Pagi'
                        ? 'bg-[#435B48] text-white border-[#435B48] shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5 text-amber-300" />
                    <span>Sekolah (Pagi)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormPelKategori('KBM Siang')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-xl border transition-all ${
                      formPelKategori === 'KBM Siang'
                        ? 'bg-[#435B48] text-white border-[#435B48] shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5 text-indigo-300" />
                    <span>Pondok (Siang)</span>
                  </button>
                </div>
              </div>

              {/* Santri */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Santri *
                </label>
                <select
                  value={formPelSantriId}
                  onChange={(e) => setFormPelSantriId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
                >
                  {santriList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama} ({s.kelas?.nama || '-'})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Tingkat Kelas: <span className="font-bold text-[#435B48]">{pelSantriKelasNama}</span>
                </p>
              </div>

              {/* Dropdown Mata Pelajaran Dinamis */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Mata Pelajaran ({availableMapelList.length} Mapel {pelSantriKelasNama}) *
                </label>
                <select
                  value={formMapel}
                  onChange={(e) => setFormMapel(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
                >
                  {availableMapelList.map((m, idx) => (
                    <option key={m} value={m}>
                      {idx + 1}. {m}
                    </option>
                  ))}
                </select>
              </div>

              {/* Nilai Angka & Predikat */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Nilai (0-100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formNilaiAngka}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setFormNilaiAngka(val);
                      if (val >= 90) setFormPredikat('A');
                      else if (val >= 80) setFormPredikat('B');
                      else if (val >= 70) setFormPredikat('C');
                      else setFormPredikat('D');
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Predikat
                  </label>
                  <select
                    value={formPredikat}
                    onChange={(e) => setFormPredikat(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none font-bold"
                  >
                    <option value="A">A (Sangat Baik)</option>
                    <option value="B">B (Baik)</option>
                    <option value="C">C (Cukup)</option>
                    <option value="D">D (Kurang)</option>
                  </select>
                </div>
              </div>

              {/* Ringkasan Materi */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Ringkasan Materi / Bab (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Bab 2 - Operasi Aljabar / Thaharah"
                  value={formMateri}
                  onChange={(e) => setFormMateri(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
                />
              </div>

              {/* Catatan */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Catatan Guru / Musyrif (Opsional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Catatan perkembangan pemahaman santri..."
                  value={formCatatan}
                  onChange={(e) => setFormCatatan(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                variant="secondary"
                size="md"
                isLoading={isSubmittingPel}
                className="w-full mt-2"
              >
                Simpan Pencapaian Pelajaran
              </Button>
            </form>
          </div>

          {/* Right: History Feed Pelajaran */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base font-bold text-[#435B48]">
                Riwayat Pencapaian Pelajaran
              </h3>

              {/* Filter Per Kategori, Kelas & Asrama */}
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={filterKategoriPel}
                  onChange={(e) => setFilterKategoriPel(e.target.value as any)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#435B48] focus:border-[#435B48] focus:outline-none"
                >
                  <option value="Semua">Semua Kategori (Pagi & Siang)</option>
                  <option value="KBM Pagi">☀️ KBM Pagi (Sekolah)</option>
                  <option value="KBM Siang">🌙 KBM Siang (Pondok)</option>
                </select>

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

            <div className="bg-white rounded-2xl border border-slate-100/80 shadow-sm overflow-hidden">
              {isLoading ? (
                <div className="p-12 text-center text-sm text-slate-400">Memuat data nilai...</div>
              ) : filteredPelajaranList.length === 0 ? (
                <div className="p-12 text-center text-slate-400 text-sm">
                  Belum ada catatan nilai pelajaran pada filter ini.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                  {filteredPelajaranList.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900">
                            {item.santri?.nama || 'Santri'}
                          </h4>
                          <span
                            className={`text-xs font-extrabold px-2 py-0.5 rounded-md border ${
                              item.kategori === 'KBM Pagi'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                            }`}
                          >
                            {item.kategori === 'KBM Pagi' ? '☀️ Sekolah' : '🌙 Pondok'}: {item.mata_pelajaran}
                          </span>
                          {item.santri?.kelas?.nama && (
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                              🏫 {item.santri.kelas.nama}
                            </span>
                          )}
                          {item.santri?.asrama && (
                            <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-medium">
                              🏠 {item.santri.asrama}
                            </span>
                          )}
                        </div>

                        {item.materi && (
                          <p className="text-xs text-slate-700 font-medium">
                            Materi: <span className="font-normal text-slate-600">{item.materi}</span>
                          </p>
                        )}

                        {item.catatan && (
                          <p className="text-xs text-slate-500 italic">
                            Catatan: "{item.catatan}"
                          </p>
                        )}

                        <p className="text-[11px] text-slate-400">
                          Pengampu: {item.penilai?.name || 'Ustadz / Guru'} • {formatDate(item.created_at)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-lg font-extrabold text-[#435B48]">{item.nilai}</span>
                          <span className="text-xs font-bold text-slate-400 ml-1">({item.predikat || 'A'})</span>
                        </div>
                        <button
                          onClick={() => handleDeleteNilai(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Hapus Nilai"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HALAQOH (SETORAN HAFALAN AL-QUR'AN) */}
      {activeTab === 'halaqoh' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Form: Input Setoran Halaqoh */}
          <div className="lg:col-span-1 p-6 space-y-4 h-fit bg-white rounded-2xl border border-slate-100/80 shadow-sm">
            <h3 className="text-base font-bold text-[#435B48] flex items-center gap-2">
              <Plus className="h-4 w-4" />
              <span>Input Setoran Halaqoh</span>
            </h3>

            <form onSubmit={handleSubmitTahfidz} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Santri *
                </label>
                <select
                  value={formHalaqohSantriId}
                  onChange={(e) => setFormHalaqohSantriId(e.target.value)}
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
                    onChange={(e) => {
                      setFormSurah(e.target.value);
                      const s = QURAN_SURAHS.find((item) => item.name === e.target.value);
                      if (s) {
                        setFormAyatStart(1);
                        setFormAyatEnd(Math.min(20, s.verses));
                      }
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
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
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
                  >
                    {JUZ_LIST.map((juzName) => (
                      <option key={juzName} value={juzName}>
                        {juzName}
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
                      onClick={() => setFormNilaiHalaqoh(val)}
                      className={`py-2 text-xs font-bold rounded-xl border transition-colors ${
                        formNilaiHalaqoh === val
                          ? 'bg-[#E67E22] text-white border-[#E67E22]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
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
                isLoading={isSubmittingHalaqoh}
                className="w-full mt-2"
              >
                Simpan Setoran
              </Button>
            </form>
          </div>

          {/* Right: History Feed Halaqoh */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base font-bold text-[#435B48]">Riwayat Setoran Halaqoh</h3>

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

            <div className="bg-white rounded-2xl border border-slate-100/80 shadow-sm overflow-hidden">
              {isLoading ? (
                <div className="p-12 text-center text-sm text-slate-400">Memuat setoran...</div>
              ) : filteredTahfidzList.length === 0 ? (
                <div className="p-12 text-center text-slate-400 text-sm">
                  Belum ada catatan setoran halaqoh pada filter ini.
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
                          Musyrif: {t.penilai?.name || 'Ustadz'} • {formatDate(t.created_at)}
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
                          onClick={() => handleDeleteTahfidz(t.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
