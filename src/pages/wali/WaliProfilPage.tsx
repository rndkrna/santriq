import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User as UserIcon,
  Mail,
  Lock,
  Phone,
  LogOut,
  Save,
  CheckCircle,
  School,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useWaliSantri } from '../../contexts/WaliSantriContext';
import { useDialog } from '../../contexts/DialogContext';
import { masterService } from '../../services/masterService';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';

export const WaliProfilPage: React.FC = () => {
  const { user, logout, updateCurrentUser } = useAuth();
  const { selectedSantri } = useWaliSantri();
  const { confirm, alert, toast } = useDialog();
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
      setSuccessMessage('Profil dan password berhasil diperbarui!');
      toast('Profil dan kata sandi berhasil diperbarui!', 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Memperbarui Profil',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: 'Keluar Akun',
      message: 'Apakah Anda yakin ingin keluar dari akun?',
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
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-[#435B48]">Profil Akun Wali</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Informasi wali dan data santri bimbingan
        </p>
      </div>

      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs font-semibold text-emerald-800">
          <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Santri Card */}
      {selectedSantri && (
        <div className="rounded-3xl bg-emerald-50 border border-emerald-100 p-4 space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
            Santri Terhubung
          </span>
          <h3 className="text-base font-bold text-slate-900">{selectedSantri.nama}</h3>
          <p className="text-xs text-slate-600">
            Kelas: {selectedSantri.kelas?.nama || '-'} • Asrama: {selectedSantri.asrama || '-'}
          </p>
        </div>
      )}

      {/* Edit Form */}
      <Card className="p-5">
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Email Login (Tetap)
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Nama Lengkap Wali
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs text-slate-800 focus:border-[#435B48] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Kata Sandi (Password)
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs text-slate-800 focus:border-[#435B48] focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-rose-600 hover:bg-rose-50 border-rose-200"
              onClick={handleLogout}
            >
              Keluar
            </Button>
            <Button
              type="submit"
              variant="secondary"
              size="sm"
              icon={<Save className="h-4 w-4" />}
              isLoading={isSubmitting}
            >
              Simpan Profil
            </Button>
          </div>
        </form>
      </Card>

      {/* Sekretariat Contact */}
      <Card className="p-4 bg-slate-50 border-slate-200/70 space-y-2">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
          <School className="h-4 w-4 text-[#435B48]" />
          <span>Kantor Sekretariat Pondok Pesantren SantriQ</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Layanan call center & administrasi wali santri buka setiap hari Senin - Sabtu pukul 08:00 - 16:00 WIB.
        </p>
        <div className="flex items-center gap-2 text-xs font-bold text-[#435B48] pt-1">
          <Phone className="h-3.5 w-3.5" />
          <span>WhatsApp Hotline: 0812-3456-7890</span>
        </div>
      </Card>
    </div>
  );
};

