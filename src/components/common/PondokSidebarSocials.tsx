import React from 'react';
import { MapPin, Globe, ExternalLink } from 'lucide-react';
import { PONDOK_CONFIG } from '../../config/pondokConfig';

// Icon SVG Resmi Media Sosial
const FacebookIcon = () => (
  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const InstagramIcon = () => (
  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const TikTokIcon = () => (
  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.47 6.27 6.27 0 0 0 1.97-4.46V8.77a8.27 8.27 0 0 0 4.79 1.51V6.84a4.84 4.84 0 0 1-.99-.15z" />
  </svg>
);

export const PondokSidebarSocials: React.FC = () => {
  const { facebook, instagram, tiktok, website } = PONDOK_CONFIG.socials;

  const socialItems = [
    {
      ...facebook,
      icon: FacebookIcon,
      hoverClass: 'hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2]',
      colorText: 'text-[#1877F2]',
    },
    {
      ...instagram,
      icon: InstagramIcon,
      hoverClass: 'hover:bg-[#E4405F] hover:text-white hover:border-[#E4405F]',
      colorText: 'text-[#E4405F]',
    },
    {
      ...tiktok,
      icon: TikTokIcon,
      hoverClass: 'hover:bg-slate-900 hover:text-white hover:border-slate-900',
      colorText: 'text-slate-900',
    },
    {
      ...website,
      icon: Globe,
      hoverClass: 'hover:bg-[#435B48] hover:text-white hover:border-[#435B48]',
      colorText: 'text-[#435B48]',
    },
  ];

  return (
    <div className="pt-4 mt-3 border-t border-slate-100 px-2 space-y-2.5">
      {/* Alamat Lengkap Pondok */}
      <a
        href={PONDOK_CONFIG.googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        title="Buka peta lokasi di Google Maps"
        className="group block p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200/80 transition-colors"
      >
        <div className="flex items-start gap-2">
          <MapPin className="h-4 w-4 text-[#E67E22] shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold text-slate-800 block group-hover:text-[#435B48] leading-snug">
              {PONDOK_CONFIG.nama}
            </span>
            <p className="text-[11px] text-slate-600 leading-relaxed mt-1 whitespace-normal break-words">
              {PONDOK_CONFIG.alamat}
            </p>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#E67E22] group-hover:text-[#D35400] mt-1.5">
              <span>Buka di Google Maps</span>
              <ExternalLink className="h-3 w-3" />
            </span>
          </div>
        </div>
      </a>

      {/* 4 Logo Medsos Langsung OTW */}
      <div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 px-1">
          Media Sosial Resmi
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {socialItems.map((soc) => {
            const Icon = soc.icon;
            return (
              <a
                key={soc.name}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`${soc.name} Resmi Pondok`}
                className={`h-9 rounded-xl border border-slate-200/80 bg-white flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 ${soc.colorText} ${soc.hoverClass}`}
              >
                <Icon />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
};

