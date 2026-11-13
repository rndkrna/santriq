import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  Sun,
  Moon,
  Bookmark,
  Link as LinkIcon,
  User,
  CheckCircle2,
  Filter,
} from 'lucide-react';
import { useWaliSantri } from '../../contexts/WaliSantriContext';
import { materiService } from '../../services/materiService';
import { MateriKBM } from '../../types/database.types';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export const WaliMateriPage: React.FC = () => {
  const { selectedSantri } = useWaliSantri();
  const [materiList, setMateriList] = useState<MateriKBM[]>([]);
  const [kategoriTab, setKategoriTab] = useState<'Semua' | 'KBM Pagi' | 'KBM Siang'>('Semua');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (selectedSantri?.kelas_id) {
      loadData(selectedSantri.kelas_id);
    } else {
      setIsLoading(false);
    }
  }, [selectedSantri, kategoriTab]);

  const loadData = async (kelasId: string) => {
    try {
      setIsLoading(true);
      const data = await materiService.getMateriList({
        kelasId,
        kategori: kategoriTab !== 'Semua' ? kategoriTab : undefined,
      });
      setMateriList(data);
    } catch (e) {
      console.error('Failed to load materi for wali:', e);
    } finally {
      setIsLoading(false);
    }
  };

  if (!selectedSantri) {
    return (
      <div className="py-16 text-center text-slate-400">
        Pilih santri terlebih dahulu untuk melihat materi pembelajaran.
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-[#435B48]">Agenda Materi Pembelajaran (KBM)</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Pantau topik materi yang dipelajari ananda <b>{selectedSantri.nama}</b> di kelas {selectedSantri.kelas?.nama || ''}
        </p>
      </div>

      {/* Tab Filter Kategori */}
      <div className="flex rounded-2xl bg-slate-100 p-1 border border-slate-200 text-xs font-semibold">
        <button
          onClick={() => setKategoriTab('Semua')}
          className={`flex-1 py-2 text-center rounded-xl transition-all ${
            kategoriTab === 'Semua'
              ? 'bg-white text-[#435B48] shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Semua Materi
        </button>
        <button
          onClick={() => setKategoriTab('KBM Pagi')}
          className={`flex-1 py-2 text-center rounded-xl transition-all flex items-center justify-center gap-1 ${
            kategoriTab === 'KBM Pagi'
              ? 'bg-white text-sky-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sun className="h-3.5 w-3.5" /> KBM Pagi (Sekolah)
        </button>
        <button
          onClick={() => setKategoriTab('KBM Siang')}
          className={`flex-1 py-2 text-center rounded-xl transition-all flex items-center justify-center gap-1 ${
            kategoriTab === 'KBM Siang'
              ? 'bg-white text-emerald-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Moon className="h-3.5 w-3.5" /> KBM Siang (Pondok)
        </button>
      </div>

      {/* List Materi Pembelajaran */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin h-8 w-8 border-b-2 border-[#435B48] rounded-full" />
        </div>
      ) : materiList.length === 0 ? (
        <Card className="text-center py-12 text-slate-400">
          <BookOpen className="h-10 w-10 mx-auto mb-2 opacity-30 text-[#435B48]" />
          <p className="font-bold text-slate-700 text-sm">Belum Ada Agenda Materi</p>
          <p className="text-xs text-slate-500 mt-1">
            Guru pengampu belum mencatat materi pembelajaran untuk kelas ini pada kategori yang dipilih.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {materiList.map((item) => (
            <Card
              key={item.id}
              className="p-4 bg-white border border-slate-200/90 shadow-xs space-y-2.5"
            >
              {/* Header Card */}
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                      item.kategori === 'KBM Pagi'
                        ? 'bg-sky-50 text-sky-700 border border-sky-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {item.kategori === 'KBM Pagi' ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
                    {item.kategori}
                  </span>

                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#435B48]/10 text-[#435B48] border border-[#435B48]/20">
                    📚 {item.mata_pelajaran}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(item.tanggal)}
                  </span>
                  {item.jam_ke && (
                    <span className="hidden sm:inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {item.jam_ke}
                    </span>
                  )}
                </div>
              </div>

              {/* Topik & Ringkasan */}
              <div>
                <h4 className="text-sm font-bold text-slate-800 tracking-tight">
                  {item.judul_materi}
                </h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed bg-slate-50/70 p-2.5 rounded-xl border border-slate-100 whitespace-pre-line">
                  {item.ringkasan_materi}
                </p>
              </div>

              {/* Tugas & Guru */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-xs">
                {item.tugas_santri ? (
                  <div className="flex items-start gap-1 text-amber-800 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200/60 text-[11px]">
                    <Bookmark className="h-3 w-3 shrink-0 mt-0.5 text-amber-600" />
                    <span><b>Tugas / PR:</b> {item.tugas_santri}</span>
                  </div>
                ) : (
                  <span className="text-slate-400 text-[11px] italic">Tidak ada tugas rumah</span>
                )}

                <div className="flex items-center gap-2 self-end sm:self-center text-[11px] text-slate-500">
                  {item.file_url && (
                    <a
                      href={item.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-600 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <LinkIcon className="h-3 w-3" /> Modul
                    </a>
                  )}
                  {item.guru?.name && (
                    <span className="flex items-center gap-1 text-slate-400">
                      <User className="h-3 w-3" /> Ustadz: {item.guru.name}
                    </span>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

