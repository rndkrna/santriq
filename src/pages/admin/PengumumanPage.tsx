import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  Plus,
  Trash2,
  Edit2,
  FileText,
  Image as ImageIcon,
  Paperclip,
  ExternalLink,
  Users,
  Calendar,
  Send,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { pengumumanService } from '../../services/pengumumanService';
import { Pengumuman } from '../../types/database.types';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const PengumumanPage: React.FC = () => {
  const { user, role } = useAuth();
  const { confirm, alert, toast } = useDialog();
  const navigate = useNavigate();

  const isSuperAdmin = role === 'super_admin' || role === 'admin';

  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterKategori, setFilterKategori] = useState<string>('Semua');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields
  const [formJudul, setFormJudul] = useState('');
  const [formIsi, setFormIsi] = useState('');
  const [formKategori, setFormKategori] = useState('Penting');
  const [formTargetRole, setFormTargetRole] = useState('semua');
  const [formFile, setFormFile] = useState<File | null>(null);
  const [existingFileUrl, setExistingFileUrl] = useState<string | null>(null);
  const [existingFileType, setExistingFileType] = useState<'image' | 'pdf' | null>(null);

  useEffect(() => {
    if (!isSuperAdmin) {
      navigate('/admin', { replace: true });
      return;
    }
    loadPengumuman();
  }, [isSuperAdmin, navigate]);

  const loadPengumuman = async () => {
    try {
      setIsLoading(true);
      const data = await pengumumanService.getPengumumanList();
      setPengumumanList(data);
    } catch (e: any) {
      console.error('Gagal memuat pengumuman:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setEditingId(null);
    setFormJudul('');
    setFormIsi('');
    setFormKategori('Penting');
    setFormTargetRole('semua');
    setFormFile(null);
    setExistingFileUrl(null);
    setExistingFileType(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: Pengumuman) => {
    setModalMode('edit');
    setEditingId(item.id);
    setFormJudul(item.judul);
    setFormIsi(item.isi);
    setFormKategori(item.kategori || 'Penting');
    setFormTargetRole(item.target_role || 'semua');
    setFormFile(null);
    setExistingFileUrl(item.file_url || null);
    setExistingFileType(item.file_type || null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formJudul.trim() || !formIsi.trim()) {
      alert({
        title: 'Form Belum Lengkap',
        message: 'Mohon isi judul dan rincian pengumuman.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmitting(true);

      let fileUrl = existingFileUrl || undefined;
      let fileType = existingFileType || undefined;
      let fileName: string | undefined;

      if (formFile) {
        const uploadRes = await pengumumanService.uploadFile(formFile);
        fileUrl = uploadRes.url;
        fileType = uploadRes.type;
        fileName = uploadRes.name;
      }

      if (modalMode === 'create') {
        await pengumumanService.createPengumuman({
          judul: formJudul.trim(),
          isi: formIsi.trim(),
          kategori: formKategori,
          targetRole: formTargetRole,
          fileUrl,
          fileType,
          fileName,
          pembuatId: user?.id,
        });
        toast('Pengumuman resmi berhasil diterbitkan!', 'success');
      } else if (editingId) {
        await pengumumanService.updatePengumuman(editingId, {
          judul: formJudul.trim(),
          isi: formIsi.trim(),
          kategori: formKategori,
          targetRole: formTargetRole,
          fileUrl,
          fileType,
          fileName,
        });
        toast('Pengumuman berhasil diperbarui!', 'success');
      }

      setIsModalOpen(false);
      loadPengumuman();
    } catch (err: any) {
      alert({
        title: 'Gagal Menyimpan Pengumuman',
        message: err.message || 'Terjadi kesalahan sistem.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: 'Hapus Pengumuman',
      message: 'Apakah Anda yakin ingin menghapus pengumuman resmi ini?',
      confirmText: 'Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (confirmed) {
      try {
        await pengumumanService.deletePengumuman(id);
        setPengumumanList((prev) => prev.filter((p) => p.id !== id));
        toast('Pengumuman berhasil dihapus', 'info');
      } catch (err: any) {
        alert({ title: 'Gagal Menghapus', message: err.message, type: 'error' });
      }
    }
  };

  const filteredList = pengumumanList.filter((p) => {
    if (filterKategori === 'Semua') return true;
    return p.kategori === filterKategori;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Pengumuman</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Publikasikan surat edaran, flyer kegiatan, dan informasi penting ke wali santri & staf
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="fixed bottom-6 right-6 z-30 h-12 w-12 rounded-full bg-[#E67E22] text-white shadow-lg shadow-[#E67E22]/30 flex items-center justify-center hover:bg-[#cf6d1a] transition-colors md:static md:h-auto md:w-auto md:rounded-xl md:px-4 md:py-2.5 md:shadow-none md:text-sm md:font-semibold md:gap-2"
        >
          <Plus className="h-5 w-5 md:h-4 md:w-4" />
          <span className="hidden md:inline">Buat Pengumuman</span>
        </button>
      </div>

      {/* Filter Kategori */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['Semua', 'Penting', 'Akademik', 'Keuangan', 'Kegiatan', 'Umum'].map((kat) => (
          <button
            key={kat}
            onClick={() => setFilterKategori(kat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              filterKategori === kat
                ? 'bg-[#435B48] text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {kat}
          </button>
        ))}
      </div>

      {/* Daftar Pengumuman Cards */}
      {isLoading ? (
        <div className="py-20 text-center text-sm text-slate-400">Memuat pengumuman...</div>
      ) : filteredList.length === 0 ? (
        <div className="py-16 text-center text-slate-400 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
          <Megaphone className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
          <p className="text-sm font-semibold">Belum ada pengumuman pada kategori ini.</p>
          <p className="text-xs text-slate-400 mt-1">Klik tombol di atas untuk menerbitkan pengumuman baru.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((item) => (
            <div key={item.id} className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm flex flex-col justify-between group relative border-l-4 border-l-[#E67E22]">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <Badge
                    variant={
                      item.kategori === 'Penting'
                        ? 'danger'
                        : item.kategori === 'Keuangan'
                        ? 'warning'
                        : item.kategori === 'Akademik'
                        ? 'primary'
                        : 'neutral'
                    }
                  >
                    {item.kategori || 'Umum'}
                  </Badge>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(item)}
                      className="p-1 text-slate-400 hover:text-[#435B48] transition-colors"
                      title="Edit Pengumuman"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Hapus Pengumuman"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-base text-slate-900 group-hover:text-[#435B48] transition-colors line-clamp-2">
                  {item.judul}
                </h3>

                <p className="text-xs text-slate-600 mt-2 line-clamp-4 leading-relaxed whitespace-pre-line">
                  {item.isi}
                </p>

                {/* Lampiran Flyer / PDF */}
                {item.file_url && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <a
                      href={item.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#435B48] bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition-colors border border-emerald-200/60"
                    >
                      {item.file_type === 'pdf' ? (
                        <FileText className="h-3.5 w-3.5 text-rose-600" />
                      ) : (
                        <ImageIcon className="h-3.5 w-3.5 text-emerald-600" />
                      )}
                      <span>
                        {item.file_type === 'pdf' ? 'Dokumen PDF (Surat Edaran)' : 'Flyer / Gambar Pengumuman'}
                      </span>
                      <ExternalLink className="h-3 w-3 ml-0.5 opacity-60" />
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  Target: {item.target_role === 'semua' ? 'Semua Pengguna' : item.target_role === 'wali_santri' ? 'Wali Santri' : 'Guru / Staf'}
                </span>
                <span>{formatDate(item.created_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit Pengumuman */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'create' ? 'Terbitkan Pengumuman Resmi' : 'Edit Pengumuman'}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Judul Pengumuman *
            </label>
            <input
              type="text"
              required
              value={formJudul}
              onChange={(e) => setFormJudul(e.target.value)}
              placeholder="Contoh: Pemberitahuan Libur Ramadhan 1448 H"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Kategori
              </label>
              <select
                value={formKategori}
                onChange={(e) => setFormKategori(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
              >
                <option value="Penting">🚨 Penting / Darurat</option>
                <option value="Akademik">📚 Akademik & Pembelajaran</option>
                <option value="Keuangan">💳 SPP & Keuangan</option>
                <option value="Kegiatan">🎪 Event & Kegiatan</option>
                <option value="Umum">📢 Informasi Umum</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Target Penerima
              </label>
              <select
                value={formTargetRole}
                onChange={(e) => setFormTargetRole(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
              >
                <option value="semua">👥 Seluruh Pengguna (Umum)</option>
                <option value="wali_santri">👨‍👩‍👦 Khusus Wali Santri</option>
                <option value="wali_kelas">👨‍🏫 Khusus Dewan Guru & Staf</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Isi / Rincian Pengumuman *
            </label>
            <textarea
              rows={4}
              required
              value={formIsi}
              onChange={(e) => setFormIsi(e.target.value)}
              placeholder="Tuliskan isi edaran atau maklumat secara jelas..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Lampirkan Flyer (JPG/PNG) atau Dokumen Edaran (PDF)
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-4 cursor-pointer hover:bg-slate-50 transition-colors">
              <Paperclip className="h-6 w-6 text-slate-400 mb-1" />
              <span className="text-xs text-slate-600 font-semibold">
                {formFile
                  ? formFile.name
                  : existingFileUrl
                  ? 'Ganti file lampiran (saat ini terlampir)'
                  : 'Klik untuk pilih file JPG, JPEG, PNG, atau PDF'}
              </span>
              <span className="text-[11px] text-slate-400 mt-0.5">
                Format yang didukung: JPG, JPEG, PNG (Flyer) atau PDF (Surat Edaran Resmi)
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/jpg,application/pdf"
                onChange={(e) => setFormFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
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
              icon={<Send className="h-4 w-4" />}
            >
              {modalMode === 'create' ? 'Terbitkan Pengumuman' : 'Simpan Perubahan'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
