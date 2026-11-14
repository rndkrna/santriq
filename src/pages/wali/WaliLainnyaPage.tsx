import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Receipt,
  Calendar,
  User,
  HeartPulse,
  HelpCircle,
  PhoneCall,
  ChevronRight,
  LogOut,
  Info,
  ShieldAlert,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { PondokInfoCard } from '../../components/common/PondokInfoCard';

export const WaliLainnyaPage: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { confirm } = useDialog();

  const menuSections = [
    {
      title: 'Fitur Santri & Administrasi',
      items: [
        {
          label: 'Agenda Materi Pembelajaran (KBM)',
          desc: 'Topik bahasan yang dipelajari ananda di kelas',
          path: '/wali/materi',
          icon: BookOpen,
          color: 'text-blue-600 bg-blue-50',
        },
        {
          label: 'Tagihan SPP & Syahriah',
          desc: 'Rincian dan riwayat pelunasan SPP bulanan',
          path: '/wali/tagihan',
          icon: Receipt,
          color: 'text-amber-600 bg-amber-50',
        },
        {
          label: 'Catatan Kedisiplinan & Pelanggaran',
          desc: 'Pantau pembinaan adab dan tata tertib santri',
          path: '/wali/pelanggaran',
          icon: ShieldAlert,
          color: 'text-rose-600 bg-rose-50',
        },
        {
          label: 'Kalender & Jadwal Pondok',
          desc: 'Agenda kegiatan, libur santri, dan ujian',
          path: '/wali/kalender',
          icon: Calendar,
          color: 'text-teal-600 bg-teal-50',
        },
        {
          label: 'Profil Akun & Kata Sandi',
          desc: 'Pengaturan data wali dan keamanan akun',
          path: '/wali/profil',
          icon: User,
          color: 'text-indigo-600 bg-indigo-50',
        },
      ],
    },
    {
      title: 'Bantuan & Layanan Pesantren',
      items: [
        {
          label: 'Call Center Sekretariat',
          desc: 'Hubungi pengurus pondok pesantren',
          path: '/wali/profil',
          icon: PhoneCall,
          color: 'text-emerald-600 bg-emerald-50',
        },
        {
          label: 'Pusat Kesehatan (Poskestren)',
          desc: 'Informasi penanganan darurat santri sakit',
          path: '/wali/sehat',
          icon: HeartPulse,
          color: 'text-rose-600 bg-rose-50',
        },
      ],
    },
  ];

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: 'Keluar Akun',
      message: 'Apakah Anda yakin ingin keluar dari aplikasi SantriQ?',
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
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Menu Lainnya</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Akses cepat layanan tagihan, kalender, dan bantuan pondok
        </p>
      </div>

      {menuSections.map((sec, idx) => (
        <div key={idx} className="space-y-2.5">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            {sec.title}
          </h3>

          <div className="space-y-2">
            {sec.items.map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  onClick={() => navigate(item.path)}
                  className="p-3.5 flex items-center justify-between bg-white rounded-2xl border border-slate-100/80 shadow-sm cursor-pointer hover:border-[#435B48]/30 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">{item.label}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>

                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Informasi Alamat & Media Sosial Pondok */}
      <PondokInfoCard />

      {/* Logout & App Info */}
      <div className="pt-2">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold hover:bg-rose-100 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar Akun SantriQ</span>
        </button>

        <p className="text-center text-[11px] text-slate-400 mt-4">
          SantriQ Mobile Web App • Versi 1.0.0 (Migrasi Flutter ke React)
        </p>
      </div>
    </div>
  );
};

