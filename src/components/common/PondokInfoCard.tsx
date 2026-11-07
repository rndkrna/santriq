import React from 'react';
import {
  MapPin,
  Phone,
  Clock,
  ExternalLink,
  Globe,
  School,
  Share2,
} from 'lucide-react';
import { PONDOK_CONFIG } from '../../config/pondokConfig';
import { Card } from './Card';

// Icon SVG Resmi Media Sosial
const FacebookIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const InstagramIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const TikTokIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.47 6.27 6.27 0 0 0 1.97-4.46V8.77a8.27 8.27 0 0 0 4.79 1.51V6.84a4.84 4.84 0 0 1-.99-.15z" />
  </svg>
);

const WebsiteIcon = () => (
  <Globe className="w-5 h-5 stroke-[2.2]" />
);

export const PondokInfoCard: React.FC<{
  title?: string;
  subtitle?: string;
  className?: string;
}> = ({
  title = 'Informasi & Media Sosial Pondok',
  subtitle = 'Kunjungi alamat atau ikuti akun media sosial resmi pondok pesantren kami',
  className = '',
}) => {
  const { facebook, instagram, tiktok, website } = PONDOK_CONFIG.socials;

  const socialButtons = [
    {
      ...facebook,
      icon: FacebookIcon,
      hoverBorder: 'hover:border-[#1877F2]',
      hoverText: 'group-hover:text-[#1877F2]',
      iconBg: 'bg-[#1877F2]/10 text-[#1877F2]',
    },
    {
      ...instagram,
      icon: InstagramIcon,
      hoverBorder: 'hover:border-[#E4405F]',
      hoverText: 'group-hover:text-[#E4405F]',
      iconBg: 'bg-[#E4405F]/10 text-[#E4405F]',
    },
    {
      ...tiktok,
      icon: TikTokIcon,
      hoverBorder: 'hover:border-slate-900',
      hoverText: 'group-hover:text-slate-900',
      iconBg: 'bg-slate-900/10 text-slate-900',
    },
    {
      ...website,
      icon: WebsiteIcon,
      hoverBorder: 'hover:border-[#435B48]',
      hoverText: 'group-hover:text-[#435B48]',
      iconBg: 'bg-[#435B48]/10 text-[#435B48]',
    },
  ];

  return (
    <Card className={`p-5 space-y-4 border-slate-200/80 shadow-sm ${className}`}>
      {/* Header Info Pondok */}
      <div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl bg-[#435B48]/10 flex items-center justify-center text-[#435B48]">
            <School className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">{PONDOK_CONFIG.nama}</h3>
            <p className="text-[11px] text-slate-500">{title}</p>
          </div>
        </div>
      </div>

      {/* Bagian Alamat Pondok */}
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
        <div className="flex items-start gap-2.5">
          <MapPin className="h-4 w-4 text-[#E67E22] shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Alamat Lengkap Pondok
            </span>
            <p className="text-xs text-slate-700 leading-relaxed font-medium mt-0.5">
              {PONDOK_CONFIG.alamat}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60 text-xs">
          <div className="flex items-center gap-1.5 text-slate-600">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-[11px]">{PONDOK_CONFIG.jamOperasional}</span>
          </div>

          <a
            href={PONDOK_CONFIG.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#E67E22] hover:text-[#D35400] transition-colors"
          >
            <span>Buka di Google Maps</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Bagian Kontak Cepat */}
      <div className="flex items-center justify-between px-1 text-xs">
        <span className="text-slate-500 font-medium">WhatsApp / Hotline:</span>
        <a
          href={PONDOK_CONFIG.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#435B48] hover:underline flex items-center gap-1"
        >
          <Phone className="h-3.5 w-3.5 text-emerald-600" />
          <span>{PONDOK_CONFIG.telepon}</span>
        </a>
      </div>

      {/* Bagian Media Sosial Resmi (4 Tombol Interaktif) */}
      <div className="pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1.5">
            <Share2 className="h-3.5 w-3.5 text-[#435B48]" />
            <span className="text-xs font-bold text-slate-700">
              Media Sosial Resmi
            </span>
          </div>
          <span className="text-[10px] text-slate-400">Klik logo untuk mengunjungi</span>
        </div>

        {/* Grid 4 Media Sosial */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {socialButtons.map((soc) => {
            const Icon = soc.icon;
            return (
              <a
                key={soc.name}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`Kunjungi ${soc.name} Resmi Pondok`}
                className={`group flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200/80 bg-white hover:shadow-md transition-all duration-200 ${soc.hoverBorder} active:scale-95`}
              >
                <div
                  className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 ${soc.iconBg}`}
                >
                  <Icon />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-xs font-bold text-slate-800 transition-colors ${soc.hoverText} truncate`}>
                    {soc.name}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate font-mono">
                    {soc.handle}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </Card>
  );
};

