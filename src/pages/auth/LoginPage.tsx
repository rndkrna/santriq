import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, School, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'super_admin' || user.role === 'admin' || user.role === 'wali_kelas') {
        navigate('/admin');
      } else {
        navigate('/wali');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal masuk. Periksa kembali email dan password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (quickEmail: string, quickPass: string) => {
    setEmail(quickEmail);
    setPassword(quickPass);
  };

  return (
    <div className="min-h-screen bg-[#FBFBFB] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-white rounded-3xl shadow-sm border border-slate-100 mb-4">
            <img
              src="/assets/images/logobaru.png"
              alt="Madev Logo"
              className="h-16 w-16 object-contain"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
          <h1 className="text-3xl font-extrabold text-[#435B48] tracking-tight">Madev</h1>
          <p className="text-sm text-slate-500 mt-1">Sistem Informasi Pondok Pesantren</p>
        </div>

        {/* Card Form */}
        <div className="bg-white rounded-3xl p-7 shadow-sm border border-slate-100/90">
          <h2 className="text-xl font-bold text-[#435B48] mb-6">Masuk ke Akun Anda</h2>

          {errorMessage && (
            <div className="mb-5 flex items-center gap-2.5 rounded-xl bg-rose-50 border border-rose-100 p-3.5 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4.5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Anda"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-3 pl-11 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-[#435B48] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#435B48]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-3 pl-11 pr-11 text-sm text-slate-800 placeholder-slate-400 focus:border-[#435B48] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#435B48]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setIsForgotModalOpen(true)}
                className="text-xs font-semibold text-[#E67E22] hover:text-[#D35400] transition-colors"
              >
                Lupa Password?
              </button>
            </div>

            <Button
              type="submit"
              variant="secondary"
              size="lg"
              isLoading={isLoading}
              className="w-full mt-2"
            >
              Masuk
            </Button>
          </form>

          {/* Quick Demo Helper Pills */}
          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400 mb-3">Akses Cepat Pengujian Role:</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@santriq.com', '123456')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700 transition-colors"
              >
                👑 Super Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('fauzan@santriq.com', '123456')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700 transition-colors"
              >
                👨‍🏫 Wali Kelas
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('guru@santriq.com', '123456')}
                className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[11px] font-semibold text-blue-700 transition-colors border border-blue-200/60"
              >
                📚 Guru Pengampu
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('budi@santriq.com', '123456')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700 transition-colors"
              >
                👨‍👩‍👦 Wali Santri
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
        title="Bantuan Lupa Password"
        subtitle="Panduan pemulihan akses akun portal pesantren"
        maxWidth="md"
      >
        <div className="space-y-4 text-center py-2">
          <div className="h-12 w-12 rounded-full bg-amber-50 text-[#E67E22] flex items-center justify-center mx-auto">
            <School className="h-6 w-6" />
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Untuk mereset password, mohon hubungi Sekretariat Admin Pondok Pesantren Madev
            atau ustadz pengampu yang bertugas.
          </p>
          <Button
            variant="primary"
            className="w-full mt-4"
            onClick={() => setIsForgotModalOpen(false)}
          >
            Mengerti
          </Button>
        </div>
      </Modal>
    </div>
  );
};

