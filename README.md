# 📱 Dashboard Wali Santri — Ponpes Online

Aplikasi mobile berbasis **Flutter** untuk memantau aktivitas dan informasi santri secara real-time oleh orang tua/wali. Dibangun dengan desain modern, responsif, dan user-friendly.

---

## 🏗️ Tech Stack

- **Framework**: Flutter (Dart)
- **Design System**: Material Design 3
- **State Management**: StatefulWidget (built-in)
- **Navigasi**: BottomNavigationBar (6 tab)
- **Warna Utama**: Biru Tua (`#1A237E`) & Oranye (`#E67E22`)

---

## 📋 Daftar Modul & Fitur Lengkap

### 1. 🏠 Modul Home (Dashboard Utama)

| Komponen | Deskripsi | Data yang Ditampilkan |
|---|---|---|
| **Header** | Judul "Dashboard Wali Santri" + tombol menu & notifikasi | — |
| **Status Utama (4 Kartu)** | Grid kartu status ringkas | Saldo (Rp 150K), Hafalan (5 Juz), Kehadiran (Hadir/Tidak Hadir), Pelanggaran (jumlah) |
| **Profil Santri** | Kartu identitas santri | Nama, Kelas, Asrama & Kamar, Foto |
| **Informasi Terkini** | Slider horizontal berisi pengumuman | Judul, Deskripsi, Kategori (Pengumuman/Akademik), Waktu posting |
| **Log Aktivitas** | Daftar aktivitas terbaru santri | Kegiatan, Waktu, Nama Ustadz |

**Data yang perlu disediakan Admin:**
- Profil santri (nama, kelas, asrama, kamar)
- Status kehadiran harian
- Catatan pelanggaran
- Pengumuman & informasi terkini
- Log aktivitas santri

---

### 2. 📚 Modul Akademik (Progres Tahfidz)

| Komponen | Deskripsi | Data yang Ditampilkan |
|---|---|---|
| **Header** | Judul "Progres Tahfidz" + menu & notifikasi | — |
| **Profil Akademik** | Kartu profil ringkas | Nama, Kelas, Program (Itqan) |
| **Kartu Progres Hafalan** | Progress bar visual | Jumlah Juz saat ini (19.5), Target (30 Juz), Persentase (65%), Sisa Juz (10.5) |
| **Riwayat Setoran** | Daftar setoran terakhir (3 item) | Nomor urut, Nama Surah, Ayat, Tanggal, Status Penilaian (Mumtaz/Jayyid Jiddan) |

**Data yang perlu disediakan Admin:**
- Input/update progres hafalan santri
- Pencatatan setoran harian (surah, ayat, tanggal)
- Pemberian nilai/status per setoran (Mumtaz, Jayyid Jiddan, Jayyid, Maqbul)
- Target hafalan per santri
- Data program akademik (Itqan, Reguler, dll)

---

### 3. 💰 Modul Keuangan (Uang Jajan)

| Komponen | Deskripsi | Data yang Ditampilkan |
|---|---|---|
| **Header** | Judul "Uang Jajan" + menu & notifikasi | — |
| **Kartu Saldo (Dompet)** | Saldo digital santri + 2 tombol aksi | Saldo saat ini (Rp 250.000) |
| **Tombol Isi Saldo** | Membuka modal top up 2 langkah | — |
| **Tombol Limit** | Pengaturan batas pengeluaran | — |
| **Statistik Bulanan** | 2 kartu ringkasan keuangan | Pengeluaran bulan ini (Rp 425.000), Pemasukan bulan ini (Rp 600.000) |
| **Daftar Transaksi** | Riwayat transaksi terakhir (3 item) | Ikon kategori, Nama transaksi, Waktu, Keterangan, Nominal (+/-) |

#### Sub-Fitur: Modal Isi Saldo (2 Langkah)

**Langkah 1 — Input Nominal:**
| Komponen | Deskripsi |
|---|---|
| Input Manual | TextField untuk ketik nominal bebas (keyboard angka) |
| Pilihan Cepat | 3 chip nominal: 50.000 / 100.000 / 200.000 |
| Tombol Lanjut | Menuju langkah pemilihan metode pembayaran |

**Langkah 2 — Metode Pembayaran:**
| Komponen | Deskripsi |
|---|---|
| Transfer Bank | Virtual Account BSI, BCA, Mandiri |
| QRIS Pay | Gopay, OVO, Dana, LinkAja |

**Data yang perlu disediakan Admin:**
- Manajemen saldo santri (top up, debit)
- Pencatatan transaksi (kantin, koperasi, dll)
- Pengaturan limit harian/mingguan/bulanan
- Laporan keuangan per santri
- Integrasi payment gateway (VA, QRIS)
- Kategori transaksi (Makanan, Alat Tulis, dll)

---

### 4. 📝 Modul Izin (Riwayat Perizinan)

| Komponen | Deskripsi | Data yang Ditampilkan |
|---|---|---|
| **Header** | Judul "Riwayat Perizinan" + menu & notifikasi | — |
| **Tab Bar** | Filter 3 tab | Semua, Aktif, Selesai |
| **Kartu Izin** | Card detail per perizinan | Judul izin, Status (DI LUAR/MENUNGGU/SELESAI), Ikon kategori, Tanggal berangkat, Tanggal kembali/estimasi, Durasi |
| **FAB (Tombol +)** | Tombol pengajuan izin baru | — |

**Jenis Status Izin:**
- 🟠 **DI LUAR** — Santri sedang di luar pondok
- 🔵 **MENUNGGU** — Pengajuan belum disetujui
- 🟢 **SELESAI** — Izin sudah selesai

**Data yang perlu disediakan Admin:**
- Approval/reject pengajuan izin
- Pencatatan jenis izin (Sakit, Pulang, Jenguk, Keluar Kota)
- Tracking status santri (di pondok/di luar)
- Tanggal berangkat & estimasi kembali
- Riwayat perizinan lengkap
- Notifikasi jika santri belum kembali

---

### 5. 🏥 Modul Sehat (Catatan Kesehatan)

| Komponen | Deskripsi | Data yang Ditampilkan |
|---|---|---|
| **Header** | Judul "Catatan Kesehatan" di dalam area putih | Tombol menu & notifikasi |
| **Kartu Mendesak** | Notifikasi prioritas tinggi | Label "MENDESAK", Judul (Permintaan Kirim Obat), Deskripsi detail, Tombol aksi "Konfirmasi Kirim" |
| **Riwayat Pekan Ini** | Daftar catatan kesehatan mingguan (3 item) | Ikon kategori, Judul kondisi, Tanggal & waktu, Deskripsi tindakan, Badge status (Sehat) |

**Jenis Catatan Kesehatan:**
- 💊 Demam / Sakit — dengan tindakan yang diberikan
- ✅ Check-up Mingguan — pemeriksaan rutin
- 💉 Pemberian Obat Rutin — vitamin, resep dokter

**Data yang perlu disediakan Admin:**
- Input catatan kesehatan harian santri
- Pencatatan tindakan medis (obat yang diberikan, dosis)
- Sistem notifikasi mendesak untuk wali (stok obat habis, sakit serius)
- Riwayat kunjungan UKS
- Jadwal pemberian obat rutin
- Status kesehatan per santri (Sehat/Sakit/Rawat)
- Permintaan kirim obat dari wali

---

### 6. 📅 Modul Kalender (Kalender Kegiatan)

| Komponen | Deskripsi | Data yang Ditampilkan |
|---|---|---|
| **Header Ganda** | Bar atas "Kalender" + sub-header "Kalender Pengajaran" | Tombol back, menu & notifikasi |
| **Grid Kalender** | Kalender bulanan interaktif | Bulan & Tahun, Navigasi bulan (</>), Hari (Min-Sab), Tanggal dengan indikator event (dot oranye), Tanggal terpilih (highlight oranye) |
| **Detail Kegiatan** | Daftar agenda dengan kartu berwarna (3 item) | Tanggal (DD), Bulan (MMM), Judul kegiatan, Lokasi, Waktu, Warna kategori |

**Jenis Kegiatan (berdasarkan warna):**
- 🟠 **Oranye** — Ujian & Akademik
- 🟢 **Hijau** — Libur & Hari Besar
- 🔵 **Biru** — Kunjungan & Acara Umum

**Data yang perlu disediakan Admin:**
- CRUD event/kegiatan (judul, tanggal, waktu, lokasi)
- Kategori kegiatan (Akademik, Libur, Kunjungan, dll)
- Pengaturan kalender akademik bulanan/semester
- Notifikasi pengingat kegiatan untuk wali
- Jadwal ujian, libur, dan acara pondok

---

## 🔔 Fitur Global (Semua Modul)

| Fitur | Deskripsi |
|---|---|
| **Bottom Navigation Bar** | 6 tab navigasi: Home, Akademik, Keuangan, Izin, Sehat, Kalender |
| **Tombol Notifikasi** | Ikon lonceng dengan badge merah (indikator notif baru) |
| **Tombol Menu** | Ikon hamburger untuk sidebar/drawer |
| **Animated Switcher** | Transisi halus antar modul (250ms) |

---

## 🔧 Kebutuhan Dashboard Admin (Rekomendasi)

Berdasarkan fitur di atas, berikut **modul yang dibutuhkan pada Dashboard Admin**:

### Modul Admin yang Harus Dibuat:

| No | Modul Admin | Fungsi Utama |
|---|---|---|
| 1 | **Manajemen Santri** | CRUD data santri (profil, kelas, asrama, kamar, foto) |
| 2 | **Manajemen Akademik** | Input setoran hafalan, penilaian, target per santri |
| 3 | **Manajemen Keuangan** | Top up saldo, pencatatan transaksi, laporan keuangan, pengaturan limit |
| 4 | **Manajemen Perizinan** | Approval/reject izin, tracking status, notifikasi keterlambatan |
| 5 | **Manajemen Kesehatan** | Input catatan medis, stok obat, notifikasi mendesak ke wali |
| 6 | **Manajemen Kalender** | CRUD event, jadwal akademik, kategori kegiatan |
| 7 | **Manajemen Pengumuman** | Buat & publish informasi terkini untuk wali |
| 8 | **Manajemen Notifikasi** | Kirim notifikasi push ke aplikasi wali |
| 9 | **Manajemen User** | Akun wali, akun ustadz, hak akses |
| 10 | **Laporan & Statistik** | Dashboard ringkasan, export data, grafik |

---

## 📂 Struktur Proyek

```
myapp/
├── lib/
│   └── main.dart          # Seluruh kode UI aplikasi
├── android/               # Konfigurasi Android
├── ios/                    # Konfigurasi iOS
├── pubspec.yaml           # Dependencies Flutter
└── README.md              # Dokumentasi ini
```

---

## 🚀 Cara Menjalankan

```bash
# Clone repository
git clone https://github.com/Fauzan-Aldi/MYAPP.git

# Masuk ke direktori
cd myapp

# Install dependencies
flutter pub get

# Jalankan aplikasi
flutter run
```

---

## 📌 Status Proyek

- [x] UI Dashboard Home
- [x] UI Modul Akademik (Progres Tahfidz)
- [x] UI Modul Keuangan (Uang Jajan + Top Up Flow)
- [x] UI Modul Izin (Riwayat Perizinan)
- [x] UI Modul Sehat (Catatan Kesehatan)
- [x] UI Modul Kalender (Kalender Kegiatan)
- [ ] Integrasi Backend / API
- [ ] Dashboard Admin
- [ ] Autentikasi (Login/Register)
- [ ] Push Notification
- [ ] Database

---

> **Catatan:** Saat ini seluruh data masih bersifat statis (hardcoded). Tahap selanjutnya adalah integrasi dengan backend dan pembuatan Dashboard Admin.

---

*Dibuat oleh: Fauzan Aldi — 2026*

<!-- Trigger GitHub Actions Build to Play Store -->

