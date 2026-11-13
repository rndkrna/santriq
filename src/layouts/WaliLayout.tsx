import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  BookOpen,
  Wallet,
  FileText,
  HeartPulse,
  Grid,
  Menu,
  X,
  Receipt,
  Calendar,
  User,
  LogOut,
  ChevronDown,
  ClipboardList,
  Megaphone,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWaliSantri } from '../contexts/WaliSantriContext';
import { useDialog } from '../contexts/DialogContext';
import { NotificationBell } from '../components/common/NotificationBell';
import { PondokSidebarSocials } from '../components/common/PondokSidebarSocials';

export const WaliLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { santriList, selectedSantri, setSelectedSantri } = useWaliSantri();
  const { confirm } = useDialog();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);

  const bottomNavItems = [
    { label: 'Home', path: '/wali', icon: Home, exact: true },
    { label: 'Akademik', path: '/wali/akademik', icon: BookOpen },
    { label: 'Keuangan', path: '/wali/keuangan', icon: Wallet },
    { label: 'Izin', path: '/wali/izin', icon: FileText },
    { label: 'Sehat', path: '/wali/sehat', icon: HeartPulse },
    { label: 'Lainnya', path: '/wali/lainnya', icon: Grid },
  ];

  const drawerItems = [
    { label: 'Home', path: '/wali', icon: Home },
    { label: 'Akademik & Tahfidz', path: '/wali/akademik', icon: BookOpen },
    { label: 'Materi KBM Santri', path: '/wali/materi', icon: BookOpen },
    { label: 'Keuangan Santri', path: '/wali/keuangan', icon: Wallet },
    { label: 'Perizinan', path: '/wali/izin', icon: FileText },
    { label: 'Absensi', path: '/wali/absensi', icon: ClipboardList },
    { label: 'Catatan Kesehatan', path: '/wali/sehat', icon: HeartPulse },
    { label: 'Catatan Pelanggaran', path: '/wali/pelanggaran', icon: ShieldAlert },
    { label: 'Pengumuman Pondok', path: '/wali/pengumuman', icon: Megaphone },
    { label: 'Tagihan SPP', path: '/wali/tagihan', icon: Receipt },
    { label: 'Kalender Pondok', path: '/wali/kalender', icon: Calendar },
    { label: 'Profil Akun', path: '/wali/profil', icon: User },
  ];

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
    <div className="min-h-screen bg-[#F1F4F9] flex flex-col justify-between">
      {/* Drawer Overlay */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm transition-opacity"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      {/* Drawer Menu */}
      <div
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-white shadow-2xl transition-transform duration-300 ease-in-out flex flex-col ${
          isDrawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="bg-gradient-to-br from-[#435B48] to-[#2E3E32] p-6 text-white relative">
          <button
            onClick={() => setIsDrawerOpen(false)}
            className="absolute top-4 right-4 rounded-lg p-1.5 text-white/80 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg">
              {user?.name?.charAt(0) || 'W'}
            </div>
            <div>
              <h3 className="font-bold text-base text-white line-clamp-1">{user?.name}</h3>
              <p className="text-xs text-white/75">Wali Santri</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {drawerItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setIsDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#435B48] text-white font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* Di Bawah Menu Profil Akun: Alamat & 4 Logo Media Sosial */}
          <PondokSidebarSocials />
        </div>

        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-lg mx-auto min-h-screen bg-[#FBFBFB] shadow-sm flex flex-col relative pb-20">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="rounded-full bg-[#F1F4F9] p-2 text-[#435B48] hover:bg-slate-200 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Santri Switcher Dropdown */}
            {santriList.length > 1 ? (
              <div className="relative">
                <button
                  onClick={() => setIsSwitcherOpen(!isSwitcherOpen)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F1F4F9] text-xs font-bold text-[#435B48] hover:bg-slate-200 transition-colors"
                >
                  <span className="line-clamp-1 max-w-[130px]">
                    {selectedSantri?.nama || 'Pilih Santri'}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                </button>

                {isSwitcherOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsSwitcherOpen(false)}
                    />
                    <div className="absolute top-full left-0 mt-1 w-48 rounded-xl bg-white p-1.5 shadow-lg border border-slate-100 z-50">
                      {santriList.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => {
                            setSelectedSantri(s);
                            setIsSwitcherOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold ${
                            selectedSantri?.id === s.id
                              ? 'bg-[#435B48] text-white'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {s.nama}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <img
                  src="/assets/images/logobaru.png"
                  alt="Logo"
                  className="h-7 w-7 object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <span className="text-base font-bold text-[#435B48] tracking-tight">SantriQ</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 overflow-y-auto">
          <Outlet />
        </main>

        {/* Fixed Bottom Navigation Bar (6 Tabs) */}
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
          <div className="max-w-lg mx-auto flex items-center justify-around py-1.5 px-2">
            {bottomNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
                    isActive ? 'text-[#435B48]' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <div
                    className={`p-1 rounded-xl transition-all ${
                      isActive ? 'bg-[#435B48]/10' : ''
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                  </div>
                  <span
                    className={`text-[10px] mt-0.5 tracking-tight ${
                      isActive ? 'font-bold text-[#435B48]' : 'font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};

