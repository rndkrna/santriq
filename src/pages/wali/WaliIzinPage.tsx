import React, { useState, useEffect } from 'react';
import { FileText, Plus, Calendar, Clock, AlertCircle } from 'lucide-react';
import { useWaliSantri } from '../../contexts/WaliSantriContext';
import { useDialog } from '../../contexts/DialogContext';
import { perizinanService } from '../../services/perizinanService';
import { Perizinan } from '../../types/database.types';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const WaliIzinPage: React.FC = () => {
  const { selectedSantri } = useWaliSantri();
  const { alert, toast } = useDialog();
  const [izinList, setIzinList] = useState<Perizinan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formKategori, setFormKategori] = useState('Izin Pulang');
  const [formAlasan, setFormAlasan] = useState('');
  const [formMulai, setFormMulai] = useState(new Date().toISOString().split('T')[0]);
  const [formSelesai, setFormSelesai] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (selectedSantri) {
      loadIzin(selectedSantri.id);
    }
  }, [selectedSantri]);

  const loadIzin = async (santriId: string) => {
    try {
      setIsLoading(true);
      const data = await perizinanService.getPerizinanList({ santriId });
      setIzinList(data);
    } catch (e) {
      console.error('Failed to load izin:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSantri || !formAlasan.trim()) {
      alert({
        title: 'Alasan Belum Diisi',
        message: 'Alasan izin wajib diisi sebelum mengajukan permohonan.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      await perizinanService.createPerizinan({
        santriId: selectedSantri.id,
        kategori: formKategori,
        tanggalMulai: formMulai,
        tanggalSelesai: formSelesai,
        alasan: formAlasan.trim(),
      });

      setIsModalOpen(false);
      setFormAlasan('');
      setFormKategori('Izin Pulang');
      await loadIzin(selectedSantri.id);
      toast('Permohonan izin berhasil diajukan dan sedang menunggu persetujuan ustadz.', 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Mengajukan Izin',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!selectedSantri) {
    return <div className="py-12 text-center text-slate-400">Pilih santri terlebih dahulu.</div>;
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Perizinan Santri</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pengajuan izin pulang dan rekam jejak keluar pesantren
          </p>
        </div>

        <Button
          size="sm"
          variant="secondary"
          icon={<Plus className="h-4 w-4" />}
          onClick={() => setIsModalOpen(true)}
        >
          Ajukan Izin
        </Button>
      </div>

      {/* List Izin */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="py-12 text-center text-xs text-slate-400">Memuat perizinan...</div>
        ) : izinList.length === 0 ? (
          <div className="py-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
            <FileText className="mx-auto h-10 w-10 text-slate-300 mb-2 stroke-1" />
            <p className="text-xs font-semibold">Belum ada riwayat permohonan izin.</p>
          </div>
        ) : (
          izinList.map((item) => (
            <div key={item.id} className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#435B48]/10 text-[#435B48] border border-[#435B48]/20">
                      {item.kategori || 'Izin Pulang'}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{item.alasan}</h4>
                </div>
                <Badge
                  variant={
                    item.status === 'Disetujui'
                      ? 'success'
                      : item.status === 'Ditolak'
                      ? 'danger'
                      : 'warning'
                  }
                >
                  {item.status}
                </Badge>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>
                  {formatDate(item.tanggal_mulai)} s/d {formatDate(item.tanggal_selesai)}
                </span>
              </div>

              {item.alasan_tolak && (
                <div className="rounded-xl bg-rose-50 p-2.5 text-xs text-rose-700 border border-rose-100 flex items-start gap-1.5 mt-2">
                  <AlertCircle className="h-3.5 w-3.5 text-rose-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Catatan Penolakan:</strong> {item.alasan_tolak}
                  </span>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal Ajukan Izin */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Ajukan Permohonan Izin Santri"
        maxWidth="sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-xs text-slate-600">
            Mengajukan izin untuk santri: <strong>{selectedSantri.nama}</strong>.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Kategori Izin *
            </label>
            <select
              value={formKategori}
              onChange={(e) => setFormKategori(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
            >
              <option value="Izin Pulang">🏠 Izin Pulang / Libur</option>
              <option value="Izin Keluar Sementara">🚶‍♂️ Izin Keluar Sementara (Beberapa Jam)</option>
              <option value="Izin Sakit">🏥 Izin Sakit / Pengobatan Medis</option>
              <option value="Izin Mendesak">⚠️ Izin Mendesak / Urusan Keluarga Inti</option>
              <option value="Izin Lainnya">📝 Izin Lainnya</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Keperluan / Alasan Izin *
            </label>
            <textarea
              required
              rows={3}
              value={formAlasan}
              onChange={(e) => setFormAlasan(e.target.value)}
              placeholder="Contoh: Menghadiri pernikahan keluarga di Surabaya"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Tanggal Mulai
              </label>
              <input
                type="date"
                required
                value={formMulai}
                onChange={(e) => setFormMulai(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Tanggal Selesai
              </label>
              <input
                type="date"
                required
                value={formSelesai}
                onChange={(e) => setFormSelesai(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="secondary"
              isLoading={isSubmitting}
            >
              Kirim Pengajuan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

