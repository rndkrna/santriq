// Konfigurasi Informasi Resmi Pondok Pesantren
// Dapat disesuaikan dengan profil dan akun media sosial pondok yang sebenarnya

export interface SocialMediaItem {
  name: string;
  url: string;
  handle: string;
  color: string;
  bgLight: string;
  badgeColor?: string;
}

export const PONDOK_CONFIG = {
  nama: 'Pondok Pesantren SantriQ',
  tagline: 'Mencetak Generasi Qur\'ani, Berilmu, dan Berakhlak Karimah',
  alamat: 'Jl. Pesantren No. 45, RT 02 / RW 05, Kel. Harapan Maju, Kec. Rumbai Barat, Pekanbaru, Riau 28265',
  googleMapsUrl: 'https://maps.google.com/?q=Pondok+Pesantren',
  telepon: '0812-3456-7890',
  whatsappUrl: 'https://wa.me/6281234567890',
  email: 'sekretariat@santriq.ponpes.id',
  jamOperasional: 'Senin - Sabtu: 08:00 - 16:00 WIB',
  
  socials: {
    facebook: {
      name: 'Facebook',
      url: 'https://www.facebook.com',
      handle: 'Pondok Pesantren SantriQ',
      color: '#1877F2',
      bgLight: '#EFF6FF',
    },
    instagram: {
      name: 'Instagram',
      url: 'https://www.instagram.com',
      handle: '@santriq_official',
      color: '#E4405F',
      bgLight: '#FDF2F8',
    },
    tiktok: {
      name: 'TikTok',
      url: 'https://www.tiktok.com',
      handle: '@santriq.pondok',
      color: '#000000',
      bgLight: '#F8FAFC',
    },
    website: {
      name: 'Website Resmi',
      url: 'https://santriq.id',
      handle: 'santriq.id',
      color: '#435B48',
      bgLight: '#F0FDF4',
    },
  },
};

