import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  Clock,
  CheckCircle2,
  PhoneCall,
  User,
  Info,
} from 'lucide-react';
import { useWaliSantri } from '../../contexts/WaliSantriContext';
import { pelanggaranService } from '../../services/pelanggaranService';
import { PelanggaranSantri, TingkatPelanggaran } from '../../types/database.types';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PONDOK_CONFIG } from '../../config/pondokConfig';

export const WaliPelanggaranPage: React.FC = () => {
  const { selectedSantri } = useWaliSantri();
  const [pelanggaranList, setPelanggaranList] = useState<PelanggaranSantri[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (selectedSantri) {
      loadData(selectedSantri.id);
    }
  }, [selectedSantri]);

  const loadData = async (santriId: string) => {
    try {
      setIsLoading(true);
      const data = await pelanggaranService.getPelanggaranList({ santriId });
      setPelanggaranList(data);
    } catch (e) {
      console.error('Failed to load wali pelanggaran:', e);
    } finally {
      setIsLoading(false);
    }
  };

  if (!selectedSantri) {
    return (
      <div className="py-16 text-center text-slate-400">
        Pilih santri terlebih dahulu untuk melihat catatan kedisiplinan.
      </div>
    );
  }

  // Hitung total poin pelanggaran
  const totalPoin = pelanggaranList.reduce((acc, curr) => acc + (Number(curr.poin) || 0), 0);
  const countDalamPembinaan = pelanggaranList.filter((p) => p.status === 'Dalam Pembinaan').length;

  const getDisiplinLevel = () => {
    if (totalPoin === 0) {
      return {
        label: 'Sangat Disiplin (Teladan)',
        color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
        badge: 'success' as const,
        icon: ShieldCheck,
        deskripsi: 'Alhamdulillah, santri belum pernah tercatat melakukan pelanggaran tata tertib pondok.',
      };
    }
    if (totalPoin <= 20) {
      return {
        label: 'Cukup Baik (Perlu Evaluasi Ringan)',
        color: 'text-amber-700 bg-amber-50 border-amber-200',
        badge: 'warning' as const,
        icon: AlertTriangle,
        deskripsi: 'Terdapat catatan pelanggaran ringan yang sedang dalam proses pembinaan wali kelas.',
      };
    }
    if (totalPoin <= 50) {
      return {
        label: 'Dalam Bimbingan Khusus',
        color: 'text-orange-700 bg-orange-50 border-orange-200',
        badge: 'info' as const,
        icon: AlertTriangle,
        deskripsi: 'Santri memerlukan perhatian lebih dan bimbingan bersama antara wali santri & pengurus asrama.',
      };
    }
    return {
      label: 'Peringatan Serius',
      color: 'text-rose-700 bg-rose-50 border-rose-200',
      badge: 'danger' as const,
      icon: ShieldAlert,
      deskripsi: 'Akumulasi poin telah mencapai tingkat serius. Mohon segera berkonsultasi dengan pihak pondok.',
    };
  };

  const statusDisiplin = getDisiplinLevel();
  const StatusIcon = statusDisiplin.icon;

  const getTingkatBadge = (tingkat: TingkatPelanggaran) => {
    if (tingkat === 'Ringan') return <Badge variant="warning">🟡 Ringan</Badge>;
    if (tingkat === 'Sedang') return <Badge variant="info">🟠 Sedang</Badge>;
    return <Badge variant="danger">🔴 Berat</Badge>;
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-slate-900">Catatan Kedisiplinan & Pelanggaran</h2>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Pantau pembinaan adab, tata tertib, dan kedisiplinan ananda <b>{selectedSantri.nama}</b>
        </p>
      </div>

      {/* Status Card Kedisiplinan */}
      <div className={`p-4 rounded-3xl border shadow-sm ${statusDisiplin.color} space-y-3`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-white/80 shadow-xs flex items-center justify-center shrink-0">
              <StatusIcon className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">
                Status Kedisiplinan Santri
              </span>
              <h3 className="text-base font-extrabold tracking-tight">{statusDisiplin.label}</h3>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xl font-extrabold">{totalPoin}</span>
            <span className="text-xs font-semibold block opacity-80">Poin Pelanggaran</span>
          </div>
        </div>

        <p className="text-xs leading-relaxed opacity-90 border-t border-current/15 pt-2.5">
          {statusDisiplin.deskripsi}
        </p>

        {countDalamPembinaan > 0 && (
          <div className="flex items-center gap-2 text-xs font-bold text-amber-900 bg-amber-100/70 p-2 rounded-xl">
            <Clock className="h-4 w-4 shrink-0 text-amber-700" />
            <span>Ada {countDalamPembinaan} pembinaan yang sedang aktif dipantau wali kelas.</span>
          </div>
        )}
      </div>

      {/* Daftar Catatan Pelanggaran */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Riwayat Pembinaan & Pelanggaran ({pelanggaranList.length})
          </h3>
          <span className="text-xs text-slate-500">
            Kelas: {selectedSantri.kelas?.nama || '-'}
          </span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin h-8 w-8 border-b-2 border-[#435B48] rounded-full" />
          </div>
        ) : pelanggaranList.length === 0 ? (
          <div className="text-center py-12 text-slate-400 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
            <ShieldCheck className="h-12 w-12 mx-auto mb-2 text-emerald-500 opacity-90" />
            <p className="font-bold text-slate-700 text-sm">Tidak Ada Catatan Pelanggaran</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Ananda senantiasa menjaga tata tertib, adab, dan kedisiplinan di lingkungan pondok pesantren dengan sangat baik.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {pelanggaranList.map((item) => (
              <div key={item.id} className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm space-y-3">
                {/* Header Item */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-slate-800 text-sm">{item.judul_pelanggaran}</h4>
                      {getTingkatBadge(item.tingkat)}
                      <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                        +{item.poin} Poin
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#435B48] block">
                      Kategori: {item.kategori || 'Kedisiplinan'}
                    </span>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 flex items-center gap-1 ${
                      item.status === 'Selesai'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {item.status === 'Selesai' ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Sanksi Selesai</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5" />
                        <span>Dalam Pembinaan</span>
                      </>
                    )}
                  </span>
                </div>

                {/* Kronologi */}
                {item.keterangan && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                    Kronologi: {item.keterangan}
                  </p>
                )}

                {/* Bentuk Tindakan Pembinaan */}
                {item.hukuman && (
                  <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100 text-xs text-emerald-900 space-y-0.5">
                    <span className="font-bold block">Tindakan Pembinaan Santri:</span>
                    <p className="text-slate-700 font-medium">{item.hukuman}</p>
                  </div>
                )}

                {/* Footer Info */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(item.tanggal)}
                  </span>
                  {item.pencatat?.name && (
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      Dicatat: {item.pencatat.name}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Card Konsultasi Wali Santri */}
      <div className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#435B48]">
          <Info className="h-4 w-4" />
          <span>Konsultasi & Komunikasi Wali Santri</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Catatan kedisiplinan ini ditujukan semata-mata sebagai sarana pembinaan akhlak dan evaluasi bersama agar ananda tumbuh menjadi pribadi yang beradab dan bertanggung jawab. Jika Bapak/Ibu ingin mendiskusikan perkembangan ananda, silakan hubungi kontak pondok.
        </p>
        <div className="pt-1">
          <a
            href={PONDOK_CONFIG.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#435B48] text-white text-xs font-bold hover:bg-[#344838] transition-all"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>Hubungi Sekretariat Pondok</span>
          </a>
        </div>
      </div>
    </div>
  );
};
