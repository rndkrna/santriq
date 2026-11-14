import React, { useState, useEffect } from 'react';
import { HeartPulse, AlertTriangle, CheckCircle2, Calendar } from 'lucide-react';
import { useWaliSantri } from '../../contexts/WaliSantriContext';
import { kesehatanService } from '../../services/kesehatanService';
import { KesehatanSantri } from '../../types/database.types';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export const WaliSehatPage: React.FC = () => {
  const { selectedSantri } = useWaliSantri();
  const [sehatList, setSehatList] = useState<KesehatanSantri[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (selectedSantri) {
      loadSehat(selectedSantri.id);
    }
  }, [selectedSantri]);

  const loadSehat = async (santriId: string) => {
    try {
      setIsLoading(true);
      const data = await kesehatanService.getKesehatanList({ santriId });
      setSehatList(data);
    } catch (e) {
      console.error('Failed to load kesehatan:', e);
    } finally {
      setIsLoading(false);
    }
  };

  if (!selectedSantri) {
    return <div className="py-12 text-center text-slate-400">Pilih santri terlebih dahulu.</div>;
  }

  const urgentRecord = sehatList.find((k) => k.status === 'Dipantau');

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Catatan Kesehatan</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Rekam medis dan riwayat pemantauan kesehatan di poskestren
        </p>
      </div>

      {/* Urgent Health Card */}
      {urgentRecord ? (
        <div className="rounded-3xl bg-rose-50 border border-rose-200/80 p-5 text-rose-900 shadow-sm space-y-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-rose-600 animate-pulse" />
            <h3 className="font-bold text-sm text-rose-900">
              Santri Sedang Dalam Perawatan Medis
            </h3>
          </div>
          <p className="text-xs text-rose-700 leading-relaxed font-semibold">
            Keluhan: {urgentRecord.keluhan}
          </p>
          {urgentRecord.tindakan && (
            <p className="text-xs text-rose-600">Tindakan/Obat: {urgentRecord.tindakan}</p>
          )}
          <p className="text-[11px] text-rose-400 pt-1">
            Dicatat pada: {formatDate(urgentRecord.tanggal)}
          </p>
        </div>
      ) : (
        <div className="rounded-3xl bg-emerald-50 border border-emerald-200/80 p-4 text-emerald-900 flex items-center gap-3">
          <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
          <div>
            <h4 className="font-bold text-sm">Santri dalam Kondisi Sehat</h4>
            <p className="text-xs text-emerald-700 mt-0.5">
              Tidak ada keluhan medis aktif yang dilaporkan saat ini.
            </p>
          </div>
        </div>
      )}

      {/* History List */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
          Riwayat Pengobatan
        </h3>

        <div className="space-y-2.5">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">Memuat riwayat kesehatan...</div>
          ) : sehatList.length === 0 ? (
            <div className="py-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
              <HeartPulse className="mx-auto h-10 w-10 text-slate-300 mb-2 stroke-1" />
              <p className="text-xs font-semibold">Belum ada riwayat rekam medis.</p>
            </div>
          ) : (
            sehatList.map((item) => (
              <div key={item.id} className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-800">{item.keluhan}</h4>
                  <Badge variant={item.status === 'Dipantau' ? 'danger' : 'success'}>
                    {item.status}
                  </Badge>
                </div>

                {item.tindakan && (
                  <p className="text-xs text-slate-500">
                    Tindakan & Obat: {item.tindakan}
                  </p>
                )}

                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-1">
                  <Calendar className="h-3 w-3" />
                  <span>{formatDate(item.tanggal)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

