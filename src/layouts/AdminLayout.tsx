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
  ShieldAlert,
  PanelLeftClose,
  PanelLeftOpen,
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
  // Desktop: sidebar bisa diciutkan menjadi ikon saja (disimpan di localStorage)
  const [isCollapsed, setIsCollapsed] = useState<boolean>(
    () => localStorage.getItem('santriq_sidebar_collapsed') === '1'
  );
  const toggleCollapsed = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('santriq_sidebar_collapsed', next ? '1' : '0');
      return next;
    });
  };
  // Kelas yang hanya disembunyikan saat sidebar diciutkan di desktop
  const hideWhenCollapsed = isCollapsed ? 'lg:hidden' : '';

  const isSuperAdmin = role === 'super_admin' || role === 'admin';
  const isGuru = role === 'guru';

  // Bottom nav khusus mobile layar HP (5 Tab Vital sesuai Role, item ke-5 selalu Akun)
  const bottomNavItems = isGuru
    ? [
        { label: 'Home', path: '/admin', icon: Home, exact: true },
        { label: 'Absensi', path: '/admin/absensi', icon: ClipboardList },
        { label: 'Jurnal', path: '/admin/materi', icon: BookOpen },
        { label: 'Nilai', path: '/admin/akademik', icon: GraduationCap },
        { label: 'Akun', path: '/admin/profil', icon: UserIcon },
      ]
    : isSuperAdmin
    ? [
        { label: 'Home', path: '/admin', icon: Home, exact: true },
        { label: 'Keuangan', path: '/admin/keuangan', icon: Wallet },
        { label: 'Perizinan', path: '/admin/izin', icon: FileText },
        { label: 'Santri', path: '/admin/santri', icon: Users },
        { label: 'Akun', path: '/admin/profil', icon: UserIcon },
      ]
    : [
        { label: 'Home', path: '/admin', icon: Home, exact: true },
        { label: 'Absensi', path: '/admin/absensi', icon: ClipboardList },
        { label: 'Perizinan', path: '/admin/izin', icon: FileText },
        { label: 'Santri', path: '/admin/santri', icon: Users },
        { label: 'Akun', path: '/admin/profil', icon: UserIcon },
      ];

  interface NavItem {
    label: string;
    path: string;
    icon: any;
    exact?: boolean;
  }

  interface NavSection {
    title: string;
    items: NavItem[];
  }

  const navSections: NavSection[] = isGuru
    ? [
        {
          title: 'Menu Utama',
          items: [
            { label: 'Home', path: '/admin', icon: Home, exact: true },
          ],
        },
        {
          title: 'Menu Operasional',
          items: [
            { label: 'Jurnal Materi KBM', path: '/admin/materi', icon: BookOpen },
            { label: 'Absensi Mata Pelajaran', path: '/admin/absensi', icon: ClipboardList },
            { label: 'Nilai & Capaian Rapor', path: '/admin/akademik', icon: GraduationCap },
            { label: 'Laporan Pelanggaran', path: '/admin/pelanggaran', icon: ShieldAlert },
          ],
        },
        {
          title: 'Pengaturan Sistem',
          items: [
            { label: 'Kalender Kegiatan', path: '/admin/kalender', icon: Calendar },
            { label: 'Profil Akun', path: '/admin/profil', icon: UserIcon },
          ],
        },
      ]
    : [
        {
          title: 'Menu Utama',
          items: [
            { label: 'Home', path: '/admin', icon: Home, exact: true },
          ],
        },
        {
          title: 'Menu Operasional',
          items: [
            { label: 'Manajemen Santri', path: '/admin/santri', icon: Users },
            { label: 'Absensi Santri', path: '/admin/absensi', icon: ClipboardList },
            { label: 'Akademik & Tahfidz', path: '/admin/akademik', icon: GraduationCap },
            { label: 'Jurnal Materi KBM', path: '/admin/materi', icon: BookOpen },
            { label: 'Manajemen Izin', path: '/admin/izin', icon: FileText },
            { label: 'Catatan Kesehatan', path: '/admin/kesehatan', icon: HeartPulse },
            { label: 'Laporan Pelanggaran', path: '/admin/pelanggaran', icon: ShieldAlert },
          ],
        },
        {
          title: 'Keuangan & SPP',
          items: [
            { label: 'Manajemen Keuangan', path: '/admin/keuangan', icon: Wallet },
            { label: 'Tagihan SPP', path: '/admin/tagihan', icon: Receipt },
            ...(isSuperAdmin
              ? [{ label: 'Monitoring Pembayaran', path: '/admin/xendit', icon: CreditCard }]
              : []),
          ],
        },
        {
          title: 'Informasi & Agenda',
          items: [
            ...(isSuperAdmin
              ? [{ label: 'Kelola Pengumuman', path: '/admin/pengumuman', icon: Megaphone }]
              : []),
            { label: 'Kalender Kegiatan', path: '/admin/kalender', icon: Calendar },
          ],
        },
        {
          title: 'Pengaturan Sistem',
          items: [
            ...(isSuperAdmin
              ? [
                  { label: 'Ruang Kelas', path: '/admin/kelas', icon: DoorOpen },
                  { label: 'Manajemen Asrama', path: '/admin/asrama', icon: Building },
                  { label: 'Akun Wali & User', path: '/admin/users', icon: UserCheck },
                ]
              : []),
            { label: 'Profil Akun', path: '/admin/profil', icon: UserIcon },
          ],
        },
      ];

  const navItems = navSections.flatMap((s) => s.items);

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
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-slate-100 flex flex-col transition-all duration-300 ease-in-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          isCollapsed ? 'lg:w-20' : 'lg:w-72'
        } ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Drawer Header with Gradient — tinggi sama dengan header utama */}
        <div
          className={`h-[72px] shrink-0 bg-gradient-to-br from-[#435B48] to-[#2E3E32] px-5 text-white relative flex items-center ${
            isCollapsed ? 'lg:px-0 lg:justify-center' : ''
          }`}
        >
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="absolute top-1/2 -translate-y-1/2 right-3 lg:hidden rounded-lg p-1.5 text-white/80 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>

          {!isCollapsed ? (
            <>
              {/* Tombol tutup sidebar (desktop saat terbuka) */}
              <button
                onClick={toggleCollapsed}
                className="hidden lg:inline-flex absolute top-1/2 -translate-y-1/2 right-3 rounded-lg p-1.5 text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Tutup sidebar"
                title="Tutup sidebar"
              >
                <PanelLeftClose className="h-4.5 w-4.5" />
              </button>

              <div className="flex items-center gap-3 min-w-0 lg:pr-8">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm overflow-hidden">
                  <img
                    src="/assets/images/logobaru.png"
                    alt="Logo Pondok"
                    className="h-9 w-9 object-contain"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold tracking-tight text-white line-clamp-1">
                    {user?.name || 'Admin'}
                  </h2>
                  <span className="inline-block rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-semibold text-white/90">
                    {isSuperAdmin ? 'Super Admin' : isGuru ? 'Guru Pengampu' : 'Wali Kelas'}
                  </span>
                </div>
              </div>
            </>
          ) : (
            /* Tampilan saat tertutup (collapsed) di desktop: Logo (bisa diklik) & Tombol Buka */
            <div className="flex flex-col items-center justify-center gap-1">
              <button
                onClick={toggleCollapsed}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm overflow-hidden hover:ring-2 hover:ring-white/50 transition-all cursor-pointer group"
                title="Klik untuk membuka sidebar"
                aria-label="Buka sidebar"
              >
                <img
                  src="/assets/images/logobaru.png"
                  alt="Logo Pondok"
                  className="h-8 w-8 object-contain group-hover:scale-105 transition-transform"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </button>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <div className={`flex-1 overflow-y-auto no-scrollbar px-4 py-3 space-y-4 ${isCollapsed ? 'lg:px-3' : ''}`}>
          {/* Tombol buka sidebar khusus saat tertutup di desktop */}
          {isCollapsed && (
            <button
              onClick={toggleCollapsed}
              className="hidden lg:flex w-full items-center justify-center py-2.5 px-0 rounded-xl bg-emerald-50 text-[#435B48] hover:bg-[#435B48] hover:text-white transition-all font-semibold mb-2 group shadow-xs"
              title="Buka sidebar"
              aria-label="Buka sidebar"
            >
              <PanelLeftOpen className="h-5 w-5 group-hover:scale-110 transition-transform" />
            </button>
          )}

          {navSections.map((sec, secIdx) => {
            if (sec.items.length === 0) return null;
            return (
              <div key={sec.title || secIdx} className="space-y-1">
                {/* Header Kategori Menu — seperti contoh: uppercase, text-[11px] font-bold text-slate-400 */}
                {isCollapsed ? (
                  secIdx > 0 && <div className="border-t border-slate-100 my-2 mx-1" />
                ) : (
                  <div className="px-3.5 pt-2 pb-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider select-none">
                    {sec.title}
                  </div>
                )}

                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.exact
                    ? location.pathname === item.path
                    : location.pathname.startsWith(item.path);

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsSidebarOpen(false)}
                      title={isCollapsed ? item.label : undefined}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-normal transition-all ${
                        isCollapsed ? 'lg:justify-center lg:px-0' : ''
                      } ${
                        isActive
                          ? 'bg-[#435B48] text-white shadow-sm shadow-[#435B48]/30 font-medium'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        className={`h-4.5 w-4.5 shrink-0 ${
                          isActive ? 'text-white' : 'text-slate-400'
                        }`}
                      />
                      <span className={`truncate ${hideWhenCollapsed}`}>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            );
          })}

          {/* Di Bawah Menu Profil Akun: Alamat & 4 Logo Media Sosial */}
          <div className={hideWhenCollapsed}>
            <PondokSidebarSocials />
          </div>
        </div>

        {/* Logout Button */}
        <div className={`p-4 border-t border-slate-100 ${isCollapsed ? 'lg:px-3' : ''}`}>
          <button
            onClick={handleLogout}
            title={isCollapsed ? 'Keluar (Logout)' : undefined}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-normal text-rose-600 hover:bg-rose-50 transition-colors ${
              isCollapsed ? 'lg:justify-center lg:px-0' : ''
            }`}
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" />
            <span className={hideWhenCollapsed}>Keluar (Logout)</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-[72px] shrink-0 bg-white/80 backdrop-blur-md border-b border-slate-100/80 px-4 sm:px-8 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="flex items-center justify-start">
            {/* Mobile: buka drawer */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            {/* Desktop: buka / tutup sidebar */}
            <button
              onClick={toggleCollapsed}
              className="hidden lg:inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
              aria-label={isCollapsed ? 'Buka sidebar' : 'Tutup sidebar'}
              title={isCollapsed ? 'Buka sidebar' : 'Tutup sidebar'}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          <h1 className="text-center text-base sm:text-xl font-bold text-[#435B48] tracking-tight truncate max-w-[55vw] sm:max-w-none">
            {getPageTitle()}
          </h1>

          <div className="flex items-center justify-end gap-3">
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

        {/* Page Body — Full width, no empty side spaces, pb-24 di mobile agar tidak terhalang bottom nav */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full pb-24 lg:pb-8">
          <Outlet />
        </main>

        {/* Bottom Navigation Bar (Khusus Layar HP / Mobile saja, disembunyikan di Desktop) */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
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
                    className={`text-[10px] mt-0.5 font-medium ${
                      isActive ? 'text-[#435B48] font-bold' : ''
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

