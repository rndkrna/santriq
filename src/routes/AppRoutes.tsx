import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LoginPage } from '../pages/auth/LoginPage';
import { AdminLayout } from '../layouts/AdminLayout';
import { WaliLayout } from '../layouts/WaliLayout';

// Admin Pages
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { SantriManagementPage } from '../pages/admin/SantriManagementPage';
import { DetailSantriPage } from '../pages/admin/DetailSantriPage';
import { KeuanganPage } from '../pages/admin/KeuanganPage';
import { PerizinanPage } from '../pages/admin/PerizinanPage';
import { AkademikTahfidzPage } from '../pages/admin/AkademikTahfidzPage';
import { KesehatanPage } from '../pages/admin/KesehatanPage';
import { KalenderPage } from '../pages/admin/KalenderPage';
import { TagihanSPPPage } from '../pages/admin/TagihanSPPPage';
import { UsersPage } from '../pages/admin/UsersPage';
import { KelasPage } from '../pages/admin/KelasPage';
import { AsramaPage } from '../pages/admin/AsramaPage';
import { XenditLogsPage } from '../pages/admin/XenditLogsPage';
import { AdminProfilPage } from '../pages/admin/AdminProfilPage';
import { AbsensiPage } from '../pages/admin/AbsensiPage';
import { PengumumanPage } from '../pages/admin/PengumumanPage';
import { PelanggaranPage } from '../pages/admin/PelanggaranPage';
import { MateriKBMPage } from '../pages/admin/MateriKBMPage';

// Wali Pages
import { WaliDashboardPage } from '../pages/wali/WaliDashboardPage';
import { WaliAkademikPage } from '../pages/wali/WaliAkademikPage';
import { WaliMateriPage } from '../pages/wali/WaliMateriPage';
import { WaliKeuanganPage } from '../pages/wali/WaliKeuanganPage';
import { WaliIzinPage } from '../pages/wali/WaliIzinPage';
import { WaliSehatPage } from '../pages/wali/WaliSehatPage';
import { WaliPelanggaranPage } from '../pages/wali/WaliPelanggaranPage';
import { WaliLainnyaPage } from '../pages/wali/WaliLainnyaPage';
import { WaliTagihanPage } from '../pages/wali/WaliTagihanPage';
import { WaliKalenderPage } from '../pages/wali/WaliKalenderPage';
import { WaliProfilPage } from '../pages/wali/WaliProfilPage';
import { WaliAbsensiPage } from '../pages/wali/WaliAbsensiPage';
import { WaliPengumumanPage } from '../pages/wali/WaliPengumumanPage';

const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  allowedRoles?: string[];
}> = ({ children, allowedRoles }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBFBFB]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#435B48]" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'wali_santri' ? '/wali' : '/admin'} replace />;
  }

  return <>{children}</>;
};

const RootRedirect: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBFBFB]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#435B48]" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (
    user.role === 'super_admin' ||
    user.role === 'admin' ||
    user.role === 'wali_kelas' ||
    user.role === 'guru'
  ) {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/wali" replace />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Admin Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['super_admin', 'admin', 'wali_kelas', 'guru']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="santri" element={<SantriManagementPage />} />
        <Route path="santri/:id" element={<DetailSantriPage />} />
        <Route path="keuangan" element={<KeuanganPage />} />
        <Route path="izin" element={<PerizinanPage />} />
        <Route path="akademik" element={<AkademikTahfidzPage />} />
        <Route path="materi" element={<MateriKBMPage />} />
        <Route path="absensi" element={<AbsensiPage />} />
        <Route path="kesehatan" element={<KesehatanPage />} />
        <Route path="pelanggaran" element={<PelanggaranPage />} />
        <Route path="kalender" element={<KalenderPage />} />
        <Route path="tagihan" element={<TagihanSPPPage />} />
        <Route path="pengumuman" element={<PengumumanPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="kelas" element={<KelasPage />} />
        <Route path="asrama" element={<AsramaPage />} />
        <Route path="xendit" element={<XenditLogsPage />} />
        <Route path="profil" element={<AdminProfilPage />} />
      </Route>

      {/* Wali Santri Protected Routes */}
      <Route
        path="/wali"
        element={
          <ProtectedRoute allowedRoles={['wali_santri', 'super_admin']}>
            <WaliLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<WaliDashboardPage />} />
        <Route path="akademik" element={<WaliAkademikPage />} />
        <Route path="materi" element={<WaliMateriPage />} />
        <Route path="keuangan" element={<WaliKeuanganPage />} />
        <Route path="izin" element={<WaliIzinPage />} />
        <Route path="absensi" element={<WaliAbsensiPage />} />
        <Route path="pengumuman" element={<WaliPengumumanPage />} />
        <Route path="sehat" element={<WaliSehatPage />} />
        <Route path="pelanggaran" element={<WaliPelanggaranPage />} />
        <Route path="lainnya" element={<WaliLainnyaPage />} />
        <Route path="tagihan" element={<WaliTagihanPage />} />
        <Route path="kalender" element={<WaliKalenderPage />} />
        <Route path="profil" element={<WaliProfilPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

