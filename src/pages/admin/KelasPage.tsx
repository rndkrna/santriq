import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Plus,
  Edit2,
  Trash2,
  Users,
  School,
} from 'lucide-react';
import { masterService } from '../../services/masterService';
import { useDialog } from '../../contexts/DialogContext';
import { santriService } from '../../services/santriService';
import { Kelas, User, Santri } from '../../types/database.types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

export const KelasPage: React.FC = () => {
  const { confirm, alert, toast } = useDialog();
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [waliKelasList, setWaliKelasList] = useState<User[]>([]);
  const [allSantri, setAllSantri] = useState<Santri[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingKelas, setEditingKelas] = useState<Kelas | null>(null);
  const [formNama, setFormNama] = useState('');
  const [formWaliId, setFormWaliId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [kData, wData, sData] = await Promise.all([
        masterService.getKelasList(),
        masterService.getUsers('wali_kelas'),
        santriService.getAllSantri(),
      ]);
      setKelasList(kData);
      setWaliKelasList(wData);
      setAllSantri(sData);
    } catch (e) {
      console.error('Failed to load kelas:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setEditingKelas(null);
    setFormNama('');
    setFormWaliId('');
    setIsModalOpen(true);
  };

  const openEditModal = (k: Kelas) => {
    setModalMode('edit');
    setEditingKelas(k);
    setFormNama(k.nama);
    setFormWaliId(k.wali_kelas_id || '');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNama.trim()) {
      alert({
        title: 'Nama Kelas Kosong',
        message: 'Nama ruang kelas wajib diisi.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      if (modalMode === 'create') {
        await masterService.createKelas(formNama.trim(), formWaliId || null);
        toast('Ruang kelas baru berhasil ditambahkan', 'success');
      } else if (editingKelas) {
        await masterService.updateKelas(editingKelas.id, formNama.trim(), formWaliId || null);
        toast('Data ruang kelas berhasil diperbarui', 'success');
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: any) {
      alert({
        title: 'Gagal Menyimpan Kelas',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (k: Kelas) => {
    const studentCount = allSantri.filter((s) => s.kelas_id === k.id).length;
    if (studentCount > 0) {
      alert({
        title: 'Tidak Dapat Dihapus',
        message: `Tidak dapat menghapus kelas ini karena masih memiliki ${studentCount} santri aktif.`,
        type: 'warning',
      });
      return;
    }
    const confirmed = await confirm({
      title: 'Hapus Ruang Kelas',
      message: `Apakah Anda yakin ingin menghapus ruang kelas "${k.nama}"?`,
      confirmText: 'Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (confirmed) {
      try {
        await masterService.deleteKelas(k.id);
        setKelasList((prev) => prev.filter((item) => item.id !== k.id));
        toast('Ruang kelas berhasil dihapus', 'info');
      } catch (err: any) {
        alert({
          title: 'Gagal Menghapus Kelas',
          message: err.message,
          type: 'error',
        });
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Kelas</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar rombongan belajar dan ustadz wali kelas yang mengampu
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="h-10 w-10 rounded-full bg-[#E67E22] text-white flex items-center justify-center shadow-lg shadow-[#E67E22]/30 hover:bg-[#D35400] transition-colors"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      {/* Grid Kelas Cards — matching CODETEA-8 */}
      {isLoading ? (
        <div className="py-20 text-center text-sm text-slate-400">Memuat data kelas...</div>
      ) : kelasList.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <GraduationCap className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
          <p className="text-sm font-semibold">Belum ada ruang kelas yang dibuat.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {kelasList.map((k) => {
            const studentCount = allSantri.filter((s) => s.kelas_id === k.id).length;
            return (
              <div key={k.id} className="bg-white rounded-2xl border border-slate-100/80 p-4 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className="h-10 w-10 rounded-xl bg-[#E67E22]/15 flex items-center justify-center shrink-0">
                    <GraduationCap className="h-5 w-5 text-[#E67E22]" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-sm text-slate-900">{k.nama}</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Wali: {k.wali_kelas?.name || 'Belum ditugaskan'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(k)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#E67E22] transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(k)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-50">
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Users className="h-3 w-3" /> Jumlah Santri
                      </span>
                      <span className="text-sm font-extrabold text-[#435B48]">
                        {studentCount} Santri
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit Kelas */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'create' ? 'Tambah Ruang Kelas' : 'Edit Ruang Kelas'}
        subtitle={modalMode === 'create' ? 'Tambahkan ruang kelas dan tetapkan wali kelas pengampu' : 'Perbarui informasi kelas atau wali kelas pengampu'}
        maxWidth="md"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Kelas <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formNama}
              onChange={(e) => setFormNama(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Wali Kelas Pengampu (Ustadz)
            </label>
            <select
              value={formWaliId}
              onChange={(e) => setFormWaliId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
            >
              <option value="">Pilih Wali Kelas</option>
              {waliKelasList.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.email})
                </option>
              ))}
            </select>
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
            >
              {modalMode === 'create' ? 'Buat Kelas' : 'Simpan'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

