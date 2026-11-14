import React, { useState, useEffect } from 'react';
import { Receipt, Upload, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useWaliSantri } from '../../contexts/WaliSantriContext';
import { useDialog } from '../../contexts/DialogContext';
import { sppService } from '../../services/sppService';
import { TagihanSPP } from '../../types/database.types';
import { formatRupiah } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const WaliTagihanPage: React.FC = () => {
  const { selectedSantri } = useWaliSantri();
  const { alert, toast } = useDialog();
  const [tagihanList, setTagihanList] = useState<TagihanSPP[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Pay Modal
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedTagihan, setSelectedTagihan] = useState<TagihanSPP | null>(null);
  const [payFile, setPayFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (selectedSantri) {
      loadTagihan(selectedSantri.id);
    }
  }, [selectedSantri]);

  const loadTagihan = async (santriId: string) => {
    try {
      setIsLoading(true);
      const data = await sppService.getTagihanList({ santriId });
      setTagihanList(data);
    } catch (e) {
      console.error('Failed to load tagihan SPP:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenPay = (item: TagihanSPP) => {
    setSelectedTagihan(item);
    setPayFile(null);
    setIsPayModalOpen(true);
  };

  const handleUploadProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTagihan || !payFile) {
      alert({
        title: 'Foto Belum Dipilih',
        message: 'Silakan pilih foto struk / bukti transfer bank terlebih dahulu.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsUploading(true);
      await sppService.uploadBuktiBayar(selectedTagihan.id, payFile);
      setIsPayModalOpen(false);
      if (selectedSantri) await loadTagihan(selectedSantri.id);
      toast('Bukti pembayaran berhasil diunggah! Sedang menunggu konfirmasi bendahara.', 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Unggah Bukti',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsUploading(false);
    }
  };

  if (!selectedSantri) {
    return <div className="py-12 text-center text-slate-400">Pilih santri terlebih dahulu.</div>;
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Tagihan SPP / Syahriah</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Iuran bulanan pendidikan pondok pesantren untuk santri
        </p>
      </div>

      {/* Rekening Tujuan Box */}
      <div className="rounded-3xl bg-emerald-50 border border-emerald-100 p-4 space-y-2">
        <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
          Rekening Pembayaran Resmi Pesantren
        </span>
        <div className="flex items-center justify-between text-xs text-slate-700 pt-1">
          <span>Bank Syariah Indonesia (BSI)</span>
          <span className="font-mono font-bold text-emerald-900">7123-4567-89</span>
        </div>
        <p className="text-[11px] text-slate-500">
          a.n. Yayasan Pondok Pesantren Madev
        </p>
      </div>

      {/* List Tagihan */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="py-12 text-center text-xs text-slate-400">Memuat tagihan...</div>
        ) : tagihanList.length === 0 ? (
          <div className="py-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
            <Receipt className="mx-auto h-10 w-10 text-slate-300 mb-2 stroke-1" />
            <p className="text-xs font-semibold">Tidak ada tagihan SPP terdaftar.</p>
          </div>
        ) : (
          tagihanList.map((item) => (
            <div key={item.id} className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">SPP Bulan {item.bulan}</h4>
                  <p className="text-lg font-extrabold text-[#435B48] mt-0.5">
                    {formatRupiah(item.nominal)}
                  </p>
                </div>

                <Badge
                  variant={
                    item.status === 'lunas'
                      ? 'success'
                      : item.status === 'menunggu_konfirmasi'
                      ? 'warning'
                      : 'danger'
                  }
                >
                  {item.status === 'lunas'
                    ? 'Lunas'
                    : item.status === 'menunggu_konfirmasi'
                    ? 'Menunggu Konfirmasi'
                    : 'Belum Bayar'}
                </Badge>
              </div>

              {item.catatan_admin && (
                <div className="text-xs bg-slate-50 rounded-xl p-2.5 text-slate-600">
                  <strong>Catatan Bendahara:</strong> {item.catatan_admin}
                </div>
              )}

              {item.status === 'belum_bayar' && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full"
                  onClick={() => handleOpenPay(item)}
                >
                  Bayar Sekarang / Kirim Bukti
                </Button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal Upload Bukti Transfer */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title="Konfirmasi Pembayaran SPP"
        subtitle="Unggah foto struk transfer bank untuk verifikasi pelunasan tagihan SPP santri"
        maxWidth="md"
      >
        <form onSubmit={handleUploadProof} className="space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-700">
            <p>
              Tagihan: <strong>Bulan {selectedTagihan?.bulan}</strong>
            </p>
            <p>
              Nominal: <strong>{formatRupiah(selectedTagihan?.nominal)}</strong>
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Unggah Foto Struk / Bukti Transfer <span className="text-rose-500">*</span>
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-5 cursor-pointer hover:bg-slate-50 transition-colors">
              <Upload className="h-6 w-6 text-slate-400 mb-1" />
              <span className="text-xs text-slate-600 font-semibold text-center">
                {payFile ? payFile.name : 'Pilih foto struk / bukti mutasi bank'}
              </span>
              <input
                type="file"
                required
                accept="image/*"
                onChange={(e) => setPayFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPayModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="secondary"
              isLoading={isUploading}
            >
              Kirim Bukti Pembayaran
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

