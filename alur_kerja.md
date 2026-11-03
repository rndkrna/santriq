# 📋 Alur Kerja Aplikasi Ponpes Online

## Dokumen Alur Kerja Sistem Dashboard Wali Santri & Super Admin

---

## 🔄 Alur Kerja Umum (Overview)

```
┌──────────────────────────────────────────────────────────────────┐
│                    ALUR KERJA UTAMA                              │
│                                                                  │
│  1. Admin Setup Awal                                             │
│     ├── Admin login ke Panel Admin                               │
│     ├── Admin mendaftarkan data santri                           │
│     ├── Admin membuat akun untuk Wali Santri                     │
│     └── Admin menghubungkan akun wali ↔ data santri              │
│                                                                  │
│  2. Wali Santri Login                                            │
│     ├── Wali login dengan akun yang dibuat admin                 │
│     └── Dashboard otomatis menampilkan data anak yang terkait    │
│                                                                  │
│  3. Operasional Harian                                           │
│     ├── Admin input data harian (hafalan, kesehatan, keuangan)   │
│     ├── Wali melihat update real-time                            │
│     ├── Wali ajukan izin → Admin approve/reject                  │
│     └── Wali isi saldo → Admin konfirmasi                        │
└──────────────────────────────────────────────────────────────────┘
```

---

## 📌 FASE 1: Setup Awal oleh Super Admin

### 1.1 Admin Login
```
Buka Aplikasi → Pilih "Super Admin" → Masukkan Email & Password → Klik Masuk
```

### 1.2 Admin Daftarkan Santri
```
Panel Admin → Menu Santri → Klik "Tambah" → Isi Form:
  ├── Nama Santri: Ahmad Fauzi
  ├── Kelas: Kelas 8A - IPA
  ├── Asrama & Kamar: Asrama Abu Bakar, Kamar 04
  └── Klik "Simpan Santri"
  
→ Santri muncul di daftar dengan status "AKTIF"
```

### 1.3 Admin Buat Akun Wali Santri
```
Panel Admin → Menu User (pengembangan) → Klik "Tambah Akun Wali" → Isi Form:
  ├── Nama Wali: Bapak Fauzan
  ├── Email: fauzan@email.com
  ├── Password: ********
  ├── Santri Terhubung: Ahmad Fauzi ← (dipilih dari daftar santri)
  └── Klik "Simpan"

→ Akun wali siap digunakan
→ Admin kirim kredensial login ke wali (via WhatsApp/SMS)
```

---

## 📌 FASE 2: Wali Santri Login & Melihat Data

### 2.1 Wali Login
```
Buka Aplikasi → Pilih "Wali Santri" → Masukkan Email & Password → Klik Masuk
→ Dashboard otomatis menampilkan data anak: Ahmad Fauzi
```

### 2.2 Fitur yang Bisa Diakses Wali

| Menu | Fitur Lihat | Fitur Input |
|---|---|---|
| **Home** | Profil anak, status kehadiran, pelanggaran, informasi terkini | — |
| **Akademik** | Progres hafalan, riwayat setoran | — |
| **Keuangan** | Saldo anak, transaksi terakhir | ✅ Isi Saldo, ✅ Atur Limit |
| **Izin** | Riwayat izin (Aktif/Menunggu/Selesai) | ✅ Ajukan Izin Baru |
| **Sehat** | Catatan kesehatan, riwayat medis | ✅ Konfirmasi Kirim Obat |
| **Kalender** | Jadwal kegiatan pondok | — |

---

## 📌 FASE 3: Operasional Harian

### 3.1 Alur Pengisian Saldo (Wali → Admin)
```
WALI:
  Keuangan → Klik "Isi Saldo" → Input Nominal (manual/pilih 50k/100k/200k)
  → Klik "Lanjut" → Pilih Metode (Transfer Bank / QRIS)
  → Lakukan Pembayaran

ADMIN:
  Panel Admin → Keuangan → Verifikasi pembayaran masuk
  → Saldo santri bertambah otomatis
  → Muncul di transaksi wali: "+Rp 200.000"
```

### 3.2 Alur Pengajuan Izin (Wali → Admin)
```
WALI:
  Izin → Klik tombol (+) → Isi Form:
    ├── Jenis: Izin Pulang / Izin Sakit / Izin Keluar Kota / Izin Jenguk
    ├── Tanggal Berangkat: 2023-11-01
    ├── Durasi: 3 hari
    ├── Alasan: "Acara keluarga di kampung"
    └── Klik "Kirim Pengajuan"
  → Status: MENUNGGU (tampil di tab "Aktif")

ADMIN:
  Panel Admin → Izin → Lihat "Menunggu Persetujuan"
  → Klik "Setujui" atau "Tolak"
    ├── Jika SETUJUI → Status berubah jadi "DI LUAR" (di sisi wali)
    ├── Jika TOLAK → Status berubah jadi "DITOLAK"
    └── Counter statistik terupdate otomatis

WALI (setelah diproses):
  Izin → Status berubah dari "MENUNGGU" menjadi "DI LUAR" ✓
```

### 3.3 Alur Input Akademik (Admin → Wali)
```
ADMIN:
  Panel Admin → Akademik → Pilih Santri → Input Setoran:
    ├── Surah: Al-Kahfi
    ├── Ayat: 1-25
    ├── Tanggal: 15 Okt 2023
    ├── Penilaian: Mumtaz / Jayyid Jiddan / Jayyid / Maqbul
    └── Klik Simpan

WALI:
  Akademik → Progres hafalan terupdate (19.5 → 20 Juz)
  → Riwayat setoran terbaru muncul di daftar
```

### 3.4 Alur Catatan Kesehatan (Admin → Wali)
```
ADMIN (Staff UKS):
  Panel Admin → Kesehatan → Pilih Santri → Input Catatan:
    ├── Kondisi: Demam
    ├── Tindakan: Diberi Paracetamol 500mg
    ├── Status: Sedang Dipantau
    └── Kirim Notifikasi Mendesak ke Wali (jika perlu)

WALI:
  Sehat → Muncul kartu "MENDESAK" → Klik "Konfirmasi Kirim" (obat)
  → Riwayat kesehatan terupdate di "Riwayat Pekan Ini"
```

### 3.5 Alur Pengaturan Limit (Wali)
```
WALI:
  Keuangan → Klik "Limit" → Modal muncul:
    ├── Pilih Periode: Harian / Mingguan / Bulanan
    ├── Input Nominal: Rp 25.000
    └── Klik "Simpan Limit"
  → Pengeluaran anak dibatasi sesuai limit yang diatur
```

### 3.6 Alur Event Kalender (Admin → Wali)
```
ADMIN:
  Panel Admin → Kalender → Klik "Tambah Event":
    ├── Judul: Ujian Semester Ganjil
    ├── Tanggal: 7 Oktober 2023
    ├── Lokasi: Gedung Serbaguna
    ├── Waktu: 08:00 WIB
    ├── Kategori: Akademik (Oranye) / Libur (Hijau) / Kunjungan (Biru)
    └── Klik Simpan

WALI:
  Kalender → Event muncul di grid dengan dot indikator
  → Detail muncul di "Detail Kegiatan" dengan warna kategori
```

---

## 📌 FASE 4: Hubungan Data Admin ↔ Wali

```
┌────────────────────┐                ┌────────────────────┐
│   SUPER ADMIN      │                │   WALI SANTRI      │
│                    │                │                    │
│  Input Santri  ────┼───────────────►│  Lihat Profil      │
│  Input Hafalan ────┼───────────────►│  Lihat Progres     │
│  Input Saldo   ────┼───────────────►│  Lihat Saldo       │
│  Approve Izin  ────┼───────────────►│  Lihat Status Izin │
│  Input Kesehatan ──┼───────────────►│  Lihat Catatan     │
│  Input Event   ────┼───────────────►│  Lihat Kalender    │
│                    │                │                    │
│  ◄─────────────────┼────────────────┤  Ajukan Izin       │
│  ◄─────────────────┼────────────────┤  Isi Saldo         │
│  ◄─────────────────┼────────────────┤  Konfirmasi Obat   │
│  ◄─────────────────┼────────────────┤  Atur Limit        │
└────────────────────┘                └────────────────────┘
```

---

## 📌 FASE 5: Pengembangan Selanjutnya (Backend)

### Yang Sudah Selesai (Frontend/UI):
- [x] Login Page dengan 2 Role
- [x] Dashboard Wali Santri (6 modul lengkap)
- [x] Dashboard Super Admin (4 modul interaktif)
- [x] Form input di semua fitur (static)
- [x] Approve/Reject izin oleh admin
- [x] Tambah/hapus santri oleh admin
- [x] Tambah transaksi keuangan oleh admin

### Yang Perlu Dikembangkan (Backend):
- [ ] Database (Firebase / MySQL / PostgreSQL)
- [ ] API Backend (Node.js / Laravel / Go)
- [ ] Autentikasi real (JWT Token)
- [ ] Push Notification (FCM)
- [ ] Fitur Register Akun Wali oleh Admin
- [ ] Upload foto santri
- [ ] Export laporan (PDF/Excel)
- [ ] Real-time sync data Admin ↔ Wali

---

## 🏗️ Struktur File Aplikasi

```
myapp/
├── lib/
│   ├── main.dart              ← Login Page + Routing
│   ├── wali_dashboard.dart    ← Dashboard Wali Santri (6 modul)
│   └── admin_dashboard.dart   ← Dashboard Super Admin (4 modul)
├── android/
├── ios/
├── pubspec.yaml
├── README.md
└── alur_kerja.md              ← Dokumen ini
```

---

## 📝 Catatan Penting

1. **Saat ini semua data bersifat STATIC** — tersimpan di memori, hilang saat restart
2. **Untuk production**, perlu backend + database agar data persistent
3. **Admin yang mendaftarkan akun Wali** — Wali tidak bisa registrasi sendiri (keamanan)
4. **1 Akun Wali = 1 atau lebih Santri** — Wali bisa punya lebih dari 1 anak di pondok

---

*Dokumen ini dibuat sebagai panduan pengembangan aplikasi Ponpes Online*
*Terakhir diupdate: 24 April 2026*
