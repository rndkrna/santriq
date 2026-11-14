import React, { useState, useEffect } from 'react';
import {
  Home,
  Plus,
  Edit2,
  Trash2,
  Users,
} from 'lucide-react';
import { masterService } from '../../services/masterService';
import { useDialog } from '../../contexts/DialogContext';
import { santriService } from '../../services/santriService';
import { Asrama, Santri } from '../../types/database.types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

export const AsramaPage: React.FC = () => {
  const { confirm, alert, toast } = useDialog();
  const [asramaList, setAsramaList] = useState<Asrama[]>([]);
  const [allSantri, setAllSantri] = useState<Santri[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingAsrama, setEditingAsrama] = useState<Asrama | null>(null);
  const [formNama, setFormNama] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [aData, sData] = await Promise.all([
        masterService.getAsramaList(),
        santriService.getAllSantri(),
      ]);
      setAsramaList(aData);
      setAllSantri(sData);
    } catch (e) {
      console.error('Failed to load asrama:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setEditingAsrama(null);
    setFormNama('');
    setIsModalOpen(true);
  };

  const openEditModal = (a: Asrama) => {
    setModalMode('edit');
    setEditingAsrama(a);
    setFormNama(a.nama);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNama.trim()) {
      alert({
        title: 'Nama Asrama Kosong',
        message: 'Nama asrama & kamar wajib diisi.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      if (modalMode === 'create') {
        await masterService.createAsrama(formNama.trim());
        toast('Asrama baru berhasil ditambahkan', 'success');
      } else if (editingAsrama) {
        await masterService.updateAsrama(editingAsrama.id, formNama.trim());
        toast('Data asrama berhasil diperbarui', 'success');
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: any) {
      alert({
        title: 'Gagal Menyimpan Asrama',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (a: Asrama) => {
    const studentCount = allSantri.filter((s) => s.asrama === a.nama).length;
    if (studentCount > 0) {
      alert({
        title: 'Tidak Dapat Dihapus',
        message: `Tidak dapat menghapus asrama ini karena masih memiliki ${studentCount} penghuni santri.`,
        type: 'warning',
      });
      return;
    }
    const confirmed = await confirm({
      title: 'Hapus Data Asrama',
      message: `Apakah Anda yakin ingin menghapus data asrama "${a.nama}"?`,
      confirmText: 'Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (confirmed) {
      try {
        await masterService.deleteAsrama(a.id);
        setAsramaList((prev) => prev.filter((item) => item.id !== a.id));
        toast('Data asrama berhasil dihapus', 'info');
      } catch (err: any) {
        alert({
          title: 'Gagal Menghapus Asrama',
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
          <h2 className="text-xl font-bold text-slate-900">Asrama</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar gedung asrama santri pondok dan kapasitas hunian
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="h-10 w-10 rounded-full bg-[#E67E22] text-white flex items-center justify-center shadow-lg shadow-[#E67E22]/30 hover:bg-[#D35400] transition-colors"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      {/* Asrama Cards — matching CODETEA-9 with purple icon */}
      {isLoading ? (
        <div className="py-20 text-center text-sm text-slate-400">Memuat data asrama...</div>
      ) : asramaList.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <Home className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
          <p className="text-sm font-semibold">Belum ada data asrama terdaftar.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {asramaList.map((a) => {
            const studentCount = allSantri.filter((s) => s.asrama === a.nama).length;
            return (
              <div key={a.id} className="bg-white rounded-2xl border border-slate-100/80 p-4 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start gap-3">
                  {/* Icon — purple matching CODETEA-9 */}
                  <div className="h-10 w-10 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
                    <Home className="h-5 w-5 text-purple-600" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-sm text-slate-900">{a.nama}</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">Kamar Santri</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(a)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#E67E22] transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(a)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-50">
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Users className="h-3 w-3" /> Penghuni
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

      {/* Modal Tambah / Edit Asrama */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'create' ? 'Tambah Asrama / Kamar' : 'Edit Asrama'}
        subtitle={modalMode === 'create' ? 'Kelola data gedung dan kamar hunian santri pondok' : 'Perbarui informasi nama asrama dan kamar santri'}
        maxWidth="md"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Asrama & Kamar <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formNama}
              onChange={(e) => setFormNama(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
            />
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
              {modalMode === 'create' ? 'Simpan' : 'Perbarui'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

