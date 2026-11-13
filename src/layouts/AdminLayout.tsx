import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Users,
  Wallet,
  FileText,
  BookOpen,
  HeartPulse,
  Calendar,
  Receipt,
  UserCheck,
  DoorOpen,
  Building,
  CreditCard,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ShieldAlert,
  ClipboardList,
  Megaphone,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useDialog } from '../contexts/DialogContext';
import { NotificationBell } from '../components/common/NotificationBell';
import { PondokSidebarSocials } from '../components/common/PondokSidebarSocials';

export const AdminLayout: React.FC = () => {
  const { user, role, logout } = useAuth();
  const { confirm } = useDialog();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const isSuperAdmin = role === 'super_admin' || role === 'admin';
  const isGuru = role === 'guru';

  const navItems = isGuru
    ? [
        { label: 'Home', path: '/admin', icon: Home, exact: true },
        { label: 'Jurnal Materi KBM', path: '/admin/materi', icon: BookOpen },
        { label: 'Absensi Mata Pelajaran', path: '/admin/absensi', icon: ClipboardList },
        { label: 'Nilai & Capaian Rapor', path: '/admin/akademik', icon: GraduationCap },
        { label: 'Laporan Pelanggaran', path: '/admin/pelanggaran', icon: ShieldAlert },
        { label: 'Kalender Kegiatan', path: '/admin/kalender', icon: Calendar },
        { label: 'Profil Akun', path: '/admin/profil', icon: UserIcon },
      ]
    : [
        { label: 'Home', path: '/admin', icon: Home, exact: true },
        { label: 'Manajemen Santri', path: '/admin/santri', icon: Users },
        { label: 'Manajemen Keuangan', path: '/admin/keuangan', icon: Wallet },
        { label: 'Manajemen Izin', path: '/admin/izin', icon: FileText },
        { label: 'Jurnal Materi KBM', path: '/admin/materi', icon: BookOpen },
        { label: 'Akademik & Tahfidz', path: '/admin/akademik', icon: GraduationCap },
        { label: 'Absensi Santri', path: '/admin/absensi', icon: ClipboardList },
        { label: 'Catatan Kesehatan', path: '/admin/kesehatan', icon: HeartPulse },
        { label: 'Laporan Pelanggaran', path: '/admin/pelanggaran', icon: ShieldAlert },
        { label: 'Kalender Kegiatan', path: '/admin/kalender', icon: Calendar },
        { label: 'Tagihan SPP', path: '/admin/tagihan', icon: Receipt },
        ...(isSuperAdmin
          ? [
              { label: 'Kelola Pengumuman', path: '/admin/pengumuman', icon: Megaphone },
              { label: 'Akun Wali & User', path: '/admin/users', icon: UserCheck },
              { label: 'Ruang Kelas', path: '/admin/kelas', icon: DoorOpen },
              { label: 'Manajemen Asrama', path: '/admin/asrama', icon: Building },
              { label: 'Monitoring Pembayaran', path: '/admin/xendit', icon: CreditCard },
            ]
          : []),
        { label: 'Profil Akun', path: '/admin/profil', icon: UserIcon },
      ];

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

  const getPageTitle = () => {
    const current = navItems.find((item) =>
      item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
    );
    if (current) return current.label;
    if (location.pathname.includes('/santri/')) return 'Detail Santri';
    return isSuperAdmin
      ? 'Dashboard Super Admin'
      : isGuru
      ? 'Dashboard Guru Pengampu'
      : 'Dashboard Wali Kelas';
  };

  return (
    <div className="min-h-screen bg-[#FBFBFB] flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-slate-100 flex flex-col transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header with Gradient */}
        <div className="bg-gradient-to-br from-[#435B48] to-[#2E3E32] p-6 text-white relative shadow-sm">
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="absolute top-4 right-4 lg:hidden rounded-lg p-1.5 text-white/80 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm shadow-inner">
              <ShieldCheck className="h-7 w-7 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white line-clamp-1">
                {user?.name || 'Admin'}
              </h2>
              <span className="inline-block rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-semibold text-white/90">
                {isSuperAdmin ? 'Super Admin' : isGuru ? 'Guru Pengampu' : 'Wali Kelas'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#435B48] text-white shadow-sm shadow-[#435B48]/30 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {/* Di Bawah Menu Profil Akun: Alamat & 4 Logo Media Sosial */}
          <PondokSidebarSocials />
        </div>

        {/* Logout Button */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100/80 px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden rounded-full bg-[#F1F4F9] p-2 text-[#435B48] hover:bg-slate-200"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-[#435B48] tracking-tight">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="h-8 w-8 rounded-full bg-[#435B48]/10 text-[#435B48] flex items-center justify-center font-bold text-xs">
                {user?.name?.charAt(0) || 'A'}
              </div>
              <div className="text-left text-xs">
                <p className="font-bold text-slate-800 line-clamp-1">{user?.name}</p>
                <p className="text-slate-400">{isSuperAdmin ? 'Super Admin' : 'Wali Kelas'}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

