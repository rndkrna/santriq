import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User as UserIcon,
  Mail,
  Lock,
  Shield,
  Save,
  LogOut,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { masterService } from '../../services/masterService';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { PondokInfoCard } from '../../components/common/PondokInfoCard';

export const AdminProfilPage: React.FC = () => {
  const { user, role, logout, updateCurrentUser } = useAuth();
  const { confirm, toast, alert } = useDialog();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState(user?.phone || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      setIsSubmitting(true);
      setSuccessMessage('');
      await masterService.updateUser(user.id, {
        name: name.trim(),
        phone: password.trim(),
      });
      updateCurrentUser({ name: name.trim(), phone: password.trim() });
      setSuccessMessage('Profil dan kata sandi berhasil diperbarui!');
      toast('Profil dan kata sandi berhasil diperbarui!', 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Memperbarui Profil',
        message: err.message || 'Terjadi kesalahan saat menyimpan perubahan.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: 'Keluar Akun Admin',
      message: 'Apakah Anda yakin ingin keluar dari akun admin?',
      confirmText: 'Ya, Keluar',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (confirmed) {
      logout();
      navigate('/login');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Profil</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Kelola informasi nama dan kata sandi akun administrator Anda
        </p>
      </div>

      {successMessage && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-semibold text-emerald-800">
          <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100/80 p-5 shadow-sm">
        <form onSubmit={handleUpdate} className="space-y-5">
          <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
            <div className="h-14 w-14 rounded-full bg-[#E67E22]/15 text-[#E67E22] flex items-center justify-center font-extrabold text-xl">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{user?.name}</h3>
              <p className="text-xs text-slate-400">{user?.email}</p>
              <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-semibold">
                {role === 'super_admin' ? 'Super Admin' : role === 'guru' ? 'Guru Pengampu' : 'Wali Kelas'}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Email Akun (Tetap)
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Nama Lengkap
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Kata Sandi (Password)
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              icon={<LogOut className="h-4 w-4 text-rose-600" />}
              className="text-rose-600 hover:bg-rose-50 border-rose-200"
              onClick={handleLogout}
            >
              Keluar Akun
            </Button>

            <Button
              type="submit"
              variant="secondary"
              icon={<Save className="h-4 w-4" />}
              isLoading={isSubmitting}
            >
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </div>

      {/* Informasi Alamat & Media Sosial Pondok */}
      <PondokInfoCard />
    </div>
  );
};

