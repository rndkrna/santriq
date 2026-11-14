import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  FileText as FileTextIcon,
  Image as ImageIcon,
  ExternalLink,
  Search,
} from 'lucide-react';
import { pengumumanService } from '../../services/pengumumanService';
import { Pengumuman } from '../../types/database.types';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';

export const WaliPengumumanPage: React.FC = () => {
  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadPengumuman();
  }, []);

  const loadPengumuman = async () => {
    try {
      setIsLoading(true);
      const data = await pengumumanService.getPengumumanList('wali_santri');
      setPengumumanList(data);
    } catch (e) {
      console.error('Gagal memuat pengumuman:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredList = pengumumanList.filter((p) => {
    const matchKat = filterKategori === 'Semua' || p.kategori === filterKategori;
    const matchSearch =
      !searchQuery ||
      p.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.isi.toLowerCase().includes(searchQuery.toLowerCase());
    return matchKat && matchSearch;
  });

  const getBadgeVariant = (kategori?: string) => {
    switch (kategori) {
      case 'Penting': return 'danger';
      case 'Keuangan': return 'warning';
      case 'Akademik': return 'primary';
      case 'Kegiatan': return 'success';
      default: return 'neutral';
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Pengumuman Pondok
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Informasi resmi, surat edaran, dan pengumuman kegiatan
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Cari pengumuman..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#435B48] focus:ring-1 focus:ring-[#435B48]"
        />
      </div>

      {/* Filter Kategori */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4">
        {['Semua', 'Penting', 'Akademik', 'Keuangan', 'Kegiatan', 'Umum'].map((kat) => (
          <button
            key={kat}
            onClick={() => setFilterKategori(kat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              filterKategori === kat
                ? 'bg-[#435B48] text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {kat}
          </button>
        ))}
      </div>

      {/* List Pengumuman */}
      {isLoading ? (
        <div className="py-16 text-center text-sm text-slate-400">
          <div className="animate-spin h-6 w-6 border-2 border-[#435B48] border-t-transparent rounded-full mx-auto mb-2" />
          Memuat pengumuman...
        </div>
      ) : filteredList.length === 0 ? (
        <div className="py-16 text-center text-slate-400 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <Megaphone className="mx-auto h-10 w-10 text-slate-300 stroke-1 mb-2" />
          <p className="text-sm font-semibold">Belum ada pengumuman.</p>
          <p className="text-xs text-slate-400 mt-1">
            {searchQuery ? 'Coba kata kunci lain.' : 'Pengumuman baru akan muncul di sini.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((item) => (
            <div key={item.id} className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm border-l-4 border-l-[#E67E22] hover:shadow-md transition-shadow">
              {/* Badge & Tanggal */}
              <div className="flex items-center justify-between mb-2">
                <Badge variant={getBadgeVariant(item.kategori)} size="sm">
                  {item.kategori || 'Info'}
                </Badge>
                <span className="text-[11px] text-slate-400 font-medium">
                  {formatDate(item.created_at)}
                </span>
              </div>

              {/* Judul */}
              <h4 className="text-sm font-bold text-slate-900 leading-snug mb-1.5">
                {item.judul}
              </h4>

              {/* Isi */}
              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                {item.isi}
              </p>

              {/* Lampiran PDF / Flyer */}
              {item.file_url && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <a
                    href={item.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#435B48] bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-xl transition-colors border border-emerald-200/70 w-full justify-center sm:w-auto sm:justify-start"
                  >
                    {item.file_type === 'pdf' ? (
                      <>
                        <FileTextIcon className="h-4 w-4 text-rose-600 shrink-0" />
                        <span>Buka Surat Edaran (PDF)</span>
                      </>
                    ) : (
                      <>
                        <ImageIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>Lihat Flyer / Gambar</span>
                      </>
                    )}
                    <ExternalLink className="h-3 w-3 ml-auto opacity-50 shrink-0" />
                  </a>

                  {/* Preview gambar inline jika image */}
                  {item.file_type === 'image' && (
                    <div className="mt-2 rounded-xl overflow-hidden border border-slate-100 max-h-48">
                      <img
                        src={item.file_url}
                        alt={item.file_name || item.judul}
                        className="w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Footer info */}
      {!isLoading && filteredList.length > 0 && (
        <p className="text-center text-[11px] text-slate-400 pb-2">
          Menampilkan {filteredList.length} pengumuman
        </p>
      )}
    </div>
  );
};

