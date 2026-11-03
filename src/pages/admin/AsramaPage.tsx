import React, { useState, useEffect } from 'react';
import {
  Building,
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#435B48]">Manajemen Asrama & Kamar</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Daftar gedung asrama santri pondok dan kapasitas hunian
          </p>
        </div>

        <Button
          variant="secondary"
          icon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          Tambah Asrama
        </Button>
      </div>

      {/* Grid Asrama Cards */}
      {isLoading ? (
        <div className="py-20 text-center text-sm text-slate-400">Memuat data asrama...</div>
      ) : asramaList.length === 0 ? (
        <Card className="py-16 text-center text-slate-400">
          <Building className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
          <p className="text-sm font-semibold">Belum ada data asrama terdaftar.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {asramaList.map((a) => {
            const studentCount = allSantri.filter((s) => s.asrama === a.nama).length;
            return (
              <Card key={a.id} className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-amber-50 text-[#E67E22] flex items-center justify-center font-bold">
                        <Building className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-slate-900">{a.nama}</h3>
                        <p className="text-xs text-slate-400">Kamar Santri</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(a)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#435B48] transition-colors"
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

                  <div className="py-3 border-t border-slate-100 text-xs flex items-center justify-between">
                    <span className="text-slate-500">Santri Penghuni:</span>
                    <span className="font-extrabold text-[#435B48]">
                      {studentCount} Santri
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit Asrama */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'create' ? 'Tambah Asrama / Kamar' : 'Edit Asrama'}
        maxWidth="sm"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Nama Asrama & Kamar *
            </label>
            <input
              type="text"
              required
              value={formNama}
              onChange={(e) => setFormNama(e.target.value)}
              placeholder="Contoh: Asrama Abu Bakar, Kamar 03"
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

