import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Plus,
  Edit2,
  Trash2,
  KeyRound,
  Shield,
  User,
  School,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { masterService } from '../../services/masterService';
import { User as UserType, UserRole } from '../../types/database.types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';

export const UsersPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { confirm, alert, toast } = useDialog();
  const [users, setUsers] = useState<UserType[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('Semua');
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('wali_santri');
  const [formPassword, setFormPassword] = useState('');

  // Reset Password Modal
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetTargetUser, setResetTargetUser] = useState<UserType | null>(null);
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const data = await masterService.getUsers();
      setUsers(data);
    } catch (e) {
      console.error('Failed to load users:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormRole('wali_santri');
    setFormPassword('123456');
    setIsModalOpen(true);
  };

  const openEditModal = (u: UserType) => {
    setModalMode('edit');
    setEditingUser(u);
    setFormName(u.name);
    setFormEmail(u.email);
    setFormRole(u.role);
    setFormPassword(u.phone || '');
    setIsModalOpen(true);
  };

  const openResetModal = (u: UserType) => {
    setResetTargetUser(u);
    setNewPassword('123456');
    setIsResetModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      if (modalMode === 'create') {
        await masterService.createUser({
          name: formName.trim(),
          email: formEmail.trim(),
          role: formRole,
          phone: formPassword.trim(),
        });
      } else if (editingUser) {
        await masterService.updateUser(editingUser.id, {
          name: formName.trim(),
          email: formEmail.trim(),
          role: formRole,
          phone: formPassword.trim(),
        });
      }
      setIsModalOpen(false);
      await loadUsers();
      toast(
        modalMode === 'create'
          ? 'Pengguna baru berhasil dibuat'
          : 'Data pengguna berhasil diperbarui',
        'success'
      );
    } catch (err: any) {
      alert({
        title: 'Gagal Menyimpan Pengguna',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTargetUser || !newPassword.trim()) return;

    try {
      setIsSubmitting(true);
      await masterService.updateUser(resetTargetUser.id, {
        phone: newPassword.trim(),
      });
      setIsResetModalOpen(false);
      await loadUsers();
      toast(`Password untuk ${resetTargetUser.email} berhasil direset!`, 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Reset Password',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (u: UserType) => {
    if (u.id === currentUser?.id) {
      alert({
        title: 'Tindakan Tidak Diizinkan',
        message: 'Tidak dapat menghapus akun Anda sendiri yang sedang aktif digunakan.',
        type: 'warning',
      });
      return;
    }
    const confirmed = await confirm({
      title: 'Hapus Akun Pengguna',
      message: `Apakah Anda yakin ingin menghapus akun pengguna "${u.name}" (${u.email})?`,
      confirmText: 'Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (confirmed) {
      try {
        await masterService.deleteUser(u.id);
        setUsers((prev) => prev.filter((item) => item.id !== u.id));
        toast('Akun pengguna berhasil dihapus', 'info');
      } catch (err: any) {
        alert({
          title: 'Gagal Menghapus Akun',
          message: err.message,
          type: 'error',
        });
      }
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'Semua' || u.role === roleFilter;
    const matchesSearch =
      (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#435B48]">Akun Wali & Pengguna</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manajemen hak akses akun Super Admin, Wali Kelas, dan Wali Santri
          </p>
        </div>

        <Button
          variant="secondary"
          icon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          Tambah Pengguna
        </Button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Cari nama atau email pengguna..."
          className="w-full sm:flex-1"
        />

        <div className="w-full sm:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full sm:w-48 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-[#435B48] focus:outline-none"
          >
            <option value="Semua">Semua Peran</option>
            <option value="super_admin">Super Admin</option>
            <option value="wali_kelas">Wali Kelas</option>
            <option value="guru">Guru Pengampu</option>
            <option value="wali_santri">Wali Santri</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center text-sm text-slate-400">Memuat daftar pengguna...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <UserCheck className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
            <p className="text-sm font-semibold">Tidak ditemukan data pengguna.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Nama Pengguna</th>
                  <th className="py-3.5 px-4 font-semibold">Email Login</th>
                  <th className="py-3.5 px-4 font-semibold">Hak Akses (Role)</th>
                  <th className="py-3.5 px-4 font-semibold">Sandi Aktif</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-[#435B48]/10 text-[#435B48] flex items-center justify-center font-bold text-xs">
                          {u.name.charAt(0)}
                        </div>
                        <span>{u.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">{u.email}</td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          u.role === 'super_admin'
                            ? 'warning'
                            : u.role === 'wali_kelas'
                            ? 'primary'
                            : u.role === 'guru'
                            ? 'info'
                            : 'neutral'
                        }
                      >
                        {u.role === 'super_admin'
                          ? '👑 Super Admin'
                          : u.role === 'wali_kelas'
                          ? '👨‍🏫 Wali Kelas'
                          : u.role === 'guru'
                          ? '📚 Guru Pengampu'
                          : '👨‍👩‍👦 Wali Santri'}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500">
                      {u.phone || '••••••'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openResetModal(u)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-amber-600 transition-colors"
                          title="Reset Password"
                        >
                          <KeyRound className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(u)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#435B48] transition-colors"
                          title="Edit Akun"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(u)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                          title="Hapus Akun"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal Tambah / Edit User */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'create' ? 'Tambah Akun Pengguna' : 'Edit Akun Pengguna'}
        maxWidth="md"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Nama Lengkap *
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Contoh: Ustadz Ahmad / Bpk Fauzan"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Email Login *
            </label>
            <input
              type="email"
              required
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              placeholder="nama@santriq.com"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Hak Akses (Role) *
            </label>
            <select
              value={formRole}
              onChange={(e) => setFormRole(e.target.value as any)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
            >
              <option value="guru">📚 Guru Pengampu (Input Materi & Absensi)</option>
              <option value="wali_kelas">👨‍🏫 Wali Kelas (Ustadz)</option>
              <option value="wali_santri">👨‍👩‍👦 Wali Santri (Orang Tua)</option>
              <option value="super_admin">👑 Super Admin (Pengelola)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Password Login *
            </label>
            <input
              type="text"
              required
              value={formPassword}
              onChange={(e) => setFormPassword(e.target.value)}
              placeholder="123456"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none font-mono"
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
              {modalMode === 'create' ? 'Buat Akun' : 'Simpan Perubahan'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Reset Password */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title="Reset Password Pengguna"
        maxWidth="sm"
      >
        <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
          <p className="text-xs text-slate-600">
            Mengatur sandi baru untuk akun:{' '}
            <strong>{resetTargetUser?.name}</strong> ({resetTargetUser?.email})
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Password Baru *
            </label>
            <input
              type="text"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Masukkan password baru"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsResetModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="secondary"
              isLoading={isSubmitting}
            >
              Simpan Sandi
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

