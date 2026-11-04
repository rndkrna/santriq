import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  ChevronRight,
  Wallet,
  Home,
  DoorOpen,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { santriService } from '../../services/santriService';
import { masterService } from '../../services/masterService';
import { Santri, Kelas, Asrama, User } from '../../types/database.types';
import { formatRupiah } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';

export const SantriManagementPage: React.FC = () => {
  const { user, role } = useAuth();
  const { confirm, alert, toast } = useDialog();
  const navigate = useNavigate();
  const isSuperAdmin = role === 'super_admin' || role === 'admin';

  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [asramaList, setAsramaList] = useState<Asrama[]>([]);
  const [waliList, setWaliList] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKelasFilter, setSelectedKelasFilter] = useState('Semua');
  const [selectedAsramaFilter, setSelectedAsramaFilter] = useState('Semua');
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingSantri, setEditingSantri] = useState<Santri | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields
  const [formNama, setFormNama] = useState('');
  const [formKelasId, setFormKelasId] = useState('');
  const [formWaliId, setFormWaliId] = useState('');
  const [formAsrama, setFormAsrama] = useState('');
  const [formJajanLimit, setFormJajanLimit] = useState(0);
  const [formSaldoJajan, setFormSaldoJajan] = useState(0);

  useEffect(() => {
    loadData();
  }, [user, role]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [santriRes, kelasRes, asramaRes, usersRes] = await Promise.all([
        santriService.getAllSantri(role || undefined, user?.id),
        masterService.getKelasList(),
        masterService.getAsramaList(),
        masterService.getUsers('wali_santri'),
      ]);

      setSantriList(santriRes);
      setKelasList(kelasRes);
      setAsramaList(asramaRes);
      setWaliList(usersRes);
    } catch (e) {
      console.error('Failed to load santri data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setEditingSantri(null);
    setFormNama('');
    setFormKelasId('');
    setFormWaliId('');
    setFormAsrama('');
    setFormJajanLimit(20000);
    setFormSaldoJajan(0);
    setIsModalOpen(true);
  };

  const openEditModal = (santri: Santri, e: React.MouseEvent) => {
    e.stopPropagation();
    setModalMode('edit');
    setEditingSantri(santri);
    setFormNama(santri.nama);
    setFormKelasId(santri.kelas_id || '');
    setFormWaliId(santri.wali_santri_id || '');
    setFormAsrama(santri.asrama || '');
    setFormJajanLimit(santri.jajan_limit || 0);
    setFormSaldoJajan(santri.saldo_jajan || 0);
    setIsModalOpen(true);
  };

  const handleDelete = async (santri: Santri, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmed = await confirm({
      title: 'Hapus Data Santri',
      message: `Hapus data santri "${santri.nama}"? Seluruh riwayat hafalan dan transaksinya juga akan ikut terhapus.`,
      confirmText: 'Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (confirmed) {
      try {
        await santriService.deleteSantri(santri.id);
        setSantriList((prev) => prev.filter((s) => s.id !== santri.id));
        toast(`Data santri ${santri.nama} berhasil dihapus`, 'info');
      } catch (err: any) {
        alert({
          title: 'Gagal Menghapus Santri',
          message: err.message,
          type: 'error',
        });
      }
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNama.trim()) {
      alert({
        title: 'Nama Santri Kosong',
        message: 'Nama lengkap santri wajib diisi.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      if (modalMode === 'create') {
        const created = await santriService.createSantri({
          nama: formNama.trim(),
          kelas_id: formKelasId || null,
          wali_santri_id: formWaliId || null,
          asrama: formAsrama || null,
          jajan_limit: Number(formJajanLimit) || 0,
          saldo_jajan: Number(formSaldoJajan) || 0,
        });
        setSantriList((prev) => [...prev, created]);
        toast('Santri baru berhasil didaftarkan', 'success');
      } else if (editingSantri) {
        await santriService.updateSantri(editingSantri.id, {
          nama: formNama.trim(),
          kelas_id: formKelasId || null,
          wali_santri_id: formWaliId || null,
          asrama: formAsrama || null,
          jajan_limit: Number(formJajanLimit) || 0,
          saldo_jajan: Number(formSaldoJajan) || 0,
        });
        await loadData();
        toast('Data santri berhasil diperbarui', 'success');
      }
      setIsModalOpen(false);
    } catch (err: any) {
      alert({
        title: 'Gagal Menyimpan Data',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter santri
  const filteredSantri = santriList.filter((s) => {
    const matchesSearch =
      (s.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.asrama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.kelas?.nama || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesKelas =
      selectedKelasFilter === 'Semua' || s.kelas_id === selectedKelasFilter;

    const matchesAsrama =
      selectedAsramaFilter === 'Semua' || s.asrama === selectedAsramaFilter;

    return matchesSearch && matchesKelas && matchesAsrama;
  });

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#435B48]">Manajemen Santri</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Daftar santri aktif beserta data wali, kelas, dan asrama
          </p>
        </div>

        {isSuperAdmin && (
          <Button
            variant="secondary"
            icon={<Plus className="h-4 w-4" />}
            onClick={openCreateModal}
          >
            Tambah Santri
          </Button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Cari nama santri, kelas, asrama..."
          className="w-full sm:flex-1"
        />

        <div className="w-full sm:w-auto shrink-0 flex flex-col sm:flex-row gap-2">
          <select
            value={selectedKelasFilter}
            onChange={(e) => setSelectedKelasFilter(e.target.value)}
            className="w-full sm:w-44 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
          >
            <option value="Semua">Semua Kelas</option>
            {kelasList.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama}
              </option>
            ))}
          </select>

          <select
            value={selectedAsramaFilter}
            onChange={(e) => setSelectedAsramaFilter(e.target.value)}
            className="w-full sm:w-44 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
          >
            <option value="Semua">Semua Asrama</option>
            {asramaList.map((a) => (
              <option key={a.id} value={a.nama}>
                {a.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Santri Cards Grid */}
      {isLoading ? (
        <div className="py-20 text-center text-sm text-slate-400">Memuat data santri...</div>
      ) : filteredSantri.length === 0 ? (
        <Card className="py-16 text-center text-slate-400">
          <Users className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
          <p className="text-sm font-semibold">Tidak ditemukan data santri.</p>
          <p className="text-xs text-slate-400 mt-1">Coba ubah kata kunci pencarian atau filter.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSantri.map((santri) => (
            <Card
              key={santri.id}
              hoverEffect
              onClick={() => navigate(`/admin/santri/${santri.id}`)}
              className="p-5 flex flex-col justify-between group relative"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-2xl bg-[#435B48]/10 text-[#435B48] flex items-center justify-center font-extrabold text-base">
                      {santri.nama.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-slate-900 group-hover:text-[#435B48] transition-colors line-clamp-1">
                        {santri.nama}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                        <DoorOpen className="h-3.5 w-3.5 text-slate-400" />
                        <span>{santri.kelas?.nama || 'Tanpa Kelas'}</span>
                      </div>
                    </div>
                  </div>

                  {isSuperAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => openEditModal(santri, e)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                        title="Edit Santri"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(santri, e)}
                        className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        title="Hapus Santri"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2 py-2 border-t border-slate-100 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1 text-slate-400">
                      <Home className="h-3.5 w-3.5" /> Asrama:
                    </span>
                    <span className="font-semibold text-slate-700">
                      {santri.asrama || 'Belum diatur'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1 text-slate-400">
                      <Wallet className="h-3.5 w-3.5" /> Saldo Jajan:
                    </span>
                    <span className="font-extrabold text-[#435B48]">
                      {formatRupiah(santri.saldo_jajan)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#E67E22] group-hover:translate-x-1 transition-transform">
                <span>Buka Detail & Riwayat</span>
                <ChevronRight className="h-4 w-4" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Form Tambah / Edit Santri */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'create' ? 'Tambah Santri Baru' : 'Edit Data Santri'}
        maxWidth="md"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Nama Lengkap Santri *
            </label>
            <input
              type="text"
              required
              value={formNama}
              onChange={(e) => setFormNama(e.target.value)}
              placeholder="Contoh: Muhammad Farhan"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Ruang Kelas
              </label>
              <select
                value={formKelasId}
                onChange={(e) => setFormKelasId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              >
                <option value="">Pilih Kelas</option>
                {kelasList.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Kamar / Asrama
              </label>
              <select
                value={formAsrama}
                onChange={(e) => setFormAsrama(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              >
                <option value="">Pilih Asrama</option>
                {asramaList.map((a) => (
                  <option key={a.id} value={a.nama}>
                    {a.nama}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Akun Wali Santri
            </label>
            <select
              value={formWaliId}
              onChange={(e) => setFormWaliId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
            >
              <option value="">Hubungkan Akun Wali</option>
              {waliList.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.email})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Limit Jajan Harian (Rp)
              </label>
              <input
                type="number"
                min="0"
                step="5000"
                value={formJajanLimit}
                onChange={(e) => setFormJajanLimit(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Saldo Awal (Rp)
              </label>
              <input
                type="number"
                min="0"
                step="10000"
                value={formSaldoJajan}
                onChange={(e) => setFormSaldoJajan(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              />
            </div>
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
              {modalMode === 'create' ? 'Simpan Santri' : 'Perbarui'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

