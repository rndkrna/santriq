# 🔍 Audit Ulang Lengkap Aplikasi SantriQ — Perbandingan Progres

> **Tanggal:** 28 Mei 2026 | **Auditor:** Antigravity AI | **Versi:** Full Re-Audit v4
> **Baseline:** Audit sebelumnya tanggal 27 Mei 2026 ([audit_clauderesults.md](file:///c:/Users/Asus/myapp/audit_clauderesults.md))

---

## 📊 RINGKASAN EKSEKUTIF — Apa yang Sudah Diperbaiki?

### Temuan Utama: Banyak Perbaikan Signifikan Sejak Audit Terakhir

| Metrik | Audit Lama (27 Mei) | Audit Baru (28 Mei) | Selisih |
|:---|:---:|:---:|:---:|
| Data Dummy (Wali Santri) | 15+ item | **4 item** | ✅ -11 |
| Data Dummy (Admin) | 7 list fallback | **0 list fallback** | ✅ -7 |
| Tombol Tidak Simpan ke DB | 6 tombol | **1 tombol** | ✅ -5 |
| Hardcoded ID | 3 jenis | **1 jenis** (fallback) | ✅ -2 |
| Fitur Belum Ada | 4 fitur | **2 fitur** | ✅ -2 |

---

## ✅ DAFTAR PERBAIKAN YANG BERHASIL DILAKUKAN

Berikut tabel **semua item yang sudah berhasil diperbaiki** sejak audit sebelumnya:

| # | Fitur | Role | Status Lama | Status Baru | Detail Perbaikan |
|:--:|:---|:---|:---|:---|:---|
| 1 | Nama di Drawer | Wali | ❌ Hardcoded "Bapak Fauzan" | ✅ `Session.currentName` | [L88](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L88) |
| 2 | UserProfileCard | Wali | ❌ Hardcoded | ✅ FutureBuilder dari `santri` + relasi `kelas` | [L305-344](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L305-L344) |
| 3 | StatusGrid Saldo | Wali | ❌ Hardcoded "Rp 150K" | ✅ FutureBuilder dari `santri.saldo_jajan` | [L352-372](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L352-L372) |
| 4 | ActivityLogItem | Wali | ❌ Hardcoded | ✅ FutureBuilder dari `tahfidz_evaluasi` + inner join `santri` | [L545-569](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L545-L569) |
| 5 | UserProfileCardAkademik | Wali | ❌ Hardcoded | ✅ FutureBuilder dari `santri` + relasi `kelas` | [L723-747](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L723-L747) |
| 6 | HafalanProgressCard | Wali | ❌ Hardcoded "19.5 Juz" | ✅ FutureBuilder, kalkulasi dari jumlah setoran | [L755-846](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L755-L846) |
| 7 | Setoran Terakhir query | Wali | ⚠️ Hardcode `santri_id` | ✅ Inner join via `wali_santri_id` | [L648](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L648) |
| 8 | FinanceStatCard | Wali | ❌ Hardcoded "425K" | ✅ FutureBuilder dari `transaksi_keuangan` | [L1083-1103](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1083-L1103) |
| 9 | TransactionItem List | Wali | ❌ 3 hardcoded cards | ✅ FutureBuilder dari `transaksi_keuangan` | [L1133-1153](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1133-L1153) |
| 10 | Top Up Modal | Wali | ❌ Tidak simpan ke DB | ✅ Insert `transaksi_keuangan` + update `saldo_jajan` | [L1554-1614](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1554-L1614) |
| 11 | IzinPage List | Wali | ❌ 3 hardcoded cards | ✅ FutureBuilder dari `perizinan` + inner join `santri` | [L1972-2007](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1972-L2007) |
| 12 | TabBar Filter Izin | Wali | ⚠️ Tidak filter | ✅ Filter by `status` (Disetujui/Selesai) | [L1979-1983](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1979-L1983) |
| 13 | Ajukan Izin Baru | Wali | ❌ Hanya SnackBar | ✅ Insert ke `perizinan` + lookup `santri_id` | [L3255-3294](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L3255-L3294) |
| 14 | UrgentHealthCard | Wali | ❌ Hardcoded "Inhaler" | ✅ FutureBuilder dari `kesehatan_santri` | [L2399-2487](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L2399-L2487) |
| 15 | HealthRecordCard List | Wali | ❌ 3 hardcoded cards | ✅ FutureBuilder dari `kesehatan_santri` | [L2339-2357](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L2339-L2357) |
| 16 | Kalender Detail Kegiatan | Wali | ❌ 3 hardcoded events | ✅ FutureBuilder dari `kalender_kegiatan` | [L2797-2828](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L2797-L2828) |
| 17 | Profil Akun Update | Wali | ❌ `Future.delayed` simulasi | ✅ Update `users` di Supabase | [L3356-3381](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L3356-L3381) |
| 18 | Profil Akun Load | Wali | ❌ Tidak ada | ✅ Load dari `users` table | [L3338-3353](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L3338-L3353) |
| 19 | StatCards Dashboard | Admin | ❌ Hardcoded "156 Santri" | ✅ FutureBuilder multi-query dari DB | [L307-363](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L307-L363) |
| 20 | Aktivitas Terbaru | Admin | ❌ 3 hardcoded items | ✅ FutureBuilder dari 3 tabel | [L369-398](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L369-L398) |
| 21 | `_santriList` fallback | Admin | ❌ List dummy ada | ✅ Dihapus, 100% DB | [L484-516](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L484-L516) |
| 22 | Filter Wali Kelas | Admin | ⚠️ Hardcoded 'Ustadz Mansur' | ✅ `Session.currentName` | [L498](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L498) |
| 23 | Tambah Santri `wali_id` | Admin | ❌ Hardcoded UUID | ✅ Lookup by nama wali | [L572-584](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L572-L584) |
| 24 | `_setoran` fallback | Admin | ❌ List dummy ada | ✅ Dihapus, 100% DB | Tidak ada lagi |
| 25 | Statistik Akademik | Admin | ❌ Hardcoded "156, 19.5" | ✅ FutureBuilder kalkulasi | [L1193-1212](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1193-L1212) |
| 26 | `santri_id` saat insert Akademik | Admin | ❌ Hardcoded UUID | ✅ Lookup by `nama` | [L1267-1282](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1267-L1282) |
| 27 | Keuangan Ringkasan | Admin | ❌ Tidak ada | ✅ FutureBuilder dari `santri` + `transaksi` | [L689-750](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L689-L750) |
| 28 | `santri_id` saat insert Keuangan | Admin | ❌ Hardcoded UUID | ✅ Lookup by `nama` | [L882-897](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L882-L897) |
| 29 | `_pendingIzin` & `_activeIzin` | Admin | ❌ List dummy ada | ✅ Dihapus, FutureBuilder dari `perizinan` | [L988-1042](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L988-L1042) |
| 30 | Izin Statistik | Admin | ❌ Hardcoded | ✅ Kalkulasi dari query real | [L993-1007](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L993-L1007) |
| 31 | `_records` fallback Kesehatan | Admin | ❌ List dummy ada | ✅ Dihapus, 100% DB | Tidak ada lagi |
| 32 | Statistik Kesehatan | Admin | ❌ Hardcoded "3, 150" | ✅ FutureBuilder kalkulasi | [L1353-1374](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1353-L1374) |
| 33 | `santri_id` saat insert Kesehatan | Admin | ❌ Hardcoded UUID | ✅ Lookup by `nama` | [L1426-1440](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1426-L1440) |
| 34 | `_events` fallback Kalender | Admin | ❌ List dummy ada | ✅ Dihapus, 100% DB | Tidak ada lagi |
| 35 | `_pengumuman` fallback | Admin | ❌ List dummy ada | ✅ Dihapus, 100% DB | Tidak ada lagi |
| 36 | `_akunWali` fallback | SA | ❌ List dummy ada | ✅ Dihapus, FutureBuilder | Tidak ada lagi |
| 37 | Reset Password | SA | ❌ Hanya SnackBar | ✅ Update `phone` di `users` | [L1855-1871](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1855-L1871) |
| 38 | Hapus Akun | SA | ❌ Hanya lokal | ✅ Delete dari `users` table | [L1878-1891](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1878-L1891) |
| 39 | Hapus Santri | Admin | ❌ Tidak ada | ✅ Delete dari `santri` table | [L655-659](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L655-L659) |
| 40 | `wali_kelas_id` Kelas | SA | ❌ Hardcoded UUID | ✅ Lookup by `name` + `role` | [L48-56](file:///c:/Users/Asus/myapp/lib/admin_kelas_page.dart#L48-L56) |
| 41 | `_kelasList` fallback | SA | ❌ List dummy ada | ✅ Dihapus, 100% DB | Tidak ada lagi |
| 42 | Jumlah Santri per Kelas | SA | ❌ Hardcoded '0' | ✅ Hitung dari relasi `santri(id)` | [L125](file:///c:/Users/Asus/myapp/lib/admin_kelas_page.dart#L125) |
| 43 | Lupa Password | Login | ❌ `onPressed: () {}` | ✅ Dialog info "hubungi admin" | [L276-284](file:///c:/Users/Asus/myapp/lib/main.dart#L276-L284) |
| 44 | Validasi Password | Login | ❌ Tidak ada | ✅ Cek `phone` column sebagai password | [L105-110](file:///c:/Users/Asus/myapp/lib/main.dart#L105-L110) |
| 45 | Akun Wali + Link Santri | SA | ❌ Tidak link | ✅ Insert user + update `wali_santri_id` | [L1793-1809](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1793-L1809) |

---

## ❌ YANG MASIH BELUM SELESAI / BELUM SESUAI REQUIREMENT

### Tabel Lengkap Fitur yang Belum Sesuai per Role

#### 🟡 Role: Wali Santri

| # | Fitur (Requirement) | Status | Masalah | Lokasi |
|:--:|:---|:---:|:---|:---|
| 1 | StatusGrid: Hafalan | ⚠️ Hardcoded | Nilai hardcoded `'-'`, seharusnya hitung dari jumlah setoran | [L364](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L364) |
| 2 | StatusGrid: Kehadiran | ⚠️ Hardcoded | Hardcoded `'Hadir'`, tidak ada tabel kehadiran di DB | [L366](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L366) |
| 3 | StatusGrid: Pelanggaran | ⚠️ Hardcoded | Hardcoded `'0'`, tidak ada tabel pelanggaran di DB | [L368](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L368) |
| 4 | Kalender Visual (Grid) | ⚠️ Hardcoded | Bulan/tahun hardcoded "Oktober 2023", tidak interaktif | [L2744](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L2744) |
| 5 | "Lihat Bukti" Foto Transaksi | ⚠️ Placeholder | Hanya menampilkan icon, bukan foto dari Storage | [L1869-1874](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1869-L1874) |
| 6 | **Tagihan Pembayaran SPP** | ❌ TIDAK ADA | Requirement minta fitur tagihan + Xendit | Belum diimplementasi |
| 7 | **Payment Gateway Xendit** | ❌ TIDAK ADA | Requirement minta demo pembayaran Xendit | Belum diimplementasi |

#### 🔵 Role: Admin / Wali Kelas

| # | Fitur (Requirement) | Status | Masalah | Lokasi |
|:--:|:---|:---:|:---|:---|
| 1 | Upload foto bukti → Wali lihat | ⚠️ Partial | Admin bisa upload, tapi sisi Wali tidak menampilkan foto asli | Wali: [L1869-1874](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1869-L1874) |
| 2 | **Monitoring Kelas Spesifik** | ⚠️ Partial | Filter santri by wali kelas sudah ada, tapi halaman lain (keuangan, izin, kesehatan) tidak filter per kelas | Admin global |
| 3 | **Validasi Pembayaran SPP** | ❌ TIDAK ADA | Belum ada fitur tagihan/SPP | Belum diimplementasi |
| 4 | isReadOnly logic terbalik | ⚠️ Bug | Super Admin `isReadOnly=true`, Wali Kelas `isReadOnly=false` — **seharusnya sebaliknya** | [L76-99](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L76-L99) |

#### 🔴 Role: Super Admin / Pengelola

| # | Fitur (Requirement) | Status | Masalah | Lokasi |
|:--:|:---|:---:|:---|:---|
| 1 | **Edit Akun Wali** | ❌ TIDAK ADA | Hanya bisa tambah, reset password, dan hapus — tidak bisa edit nama/email | - |
| 2 | **Atur Hak Akses / Role** | ❌ TIDAK ADA | Tidak ada dropdown role saat edit/tambah user | - |
| 3 | **Assign Santri ke Kelas** | ❌ TIDAK ADA | Belum ada fitur untuk memindah santri ke kelas lain | - |
| 4 | **Edit / Hapus Kelas** | ❌ TIDAK ADA | Hanya bisa tambah kelas, tidak bisa edit/hapus | - |
| 5 | **Monitoring Transaksi Xendit** | ❌ TIDAK ADA | Belum ada integrasi payment gateway | - |
| 6 | **Laporan Keseluruhan (Export)** | ❌ TIDAK ADA | Belum ada fitur export PDF/Excel | - |

---

## 🔎 AUDIT PER ROLE — STATUS LENGKAP vs REQUIREMENT

### 1. WALI SANTRI — Status Detail

| Fitur (dari Requirement) | DB? | Dummy? | Klik? | Simpan? | Status |
|:---|:---:|:---:|:---:|:---:|:---:|
| Dashboard: Lihat profil santri | ✅ | — | ✅ | — | ✅ CLEAR |
| Dashboard: Status saldo | ✅ | — | — | — | ✅ CLEAR |
| Dashboard: Status hafalan | — | ⚠️ | — | — | ❌ Hardcoded |
| Dashboard: Pengumuman | ✅ | — | ✅ | — | ✅ CLEAR |
| Dashboard: Log aktivitas | ✅ | — | — | — | ✅ CLEAR |
| Akademik: Progres tahfidz | ✅ | — | — | — | ✅ CLEAR |
| Akademik: Riwayat setoran | ✅ | — | ✅ | — | ✅ CLEAR |
| Akademik: Evaluasi hafalan | ✅ | — | ✅ | — | ✅ CLEAR |
| Keuangan: Saldo uang jajan | ✅ | — | — | — | ✅ CLEAR |
| Keuangan: Isi saldo (top up) | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Keuangan: Riwayat transaksi | ✅ | — | ✅ | — | ✅ CLEAR |
| Keuangan: Statistik bulan | ✅ | — | — | — | ✅ CLEAR |
| Keuangan: Atur limit jajan | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Keuangan: Lihat bukti foto | — | ⚠️ | ✅ | — | ⚠️ Hanya icon |
| **Keuangan: Tagihan SPP** | — | — | — | — | ❌ BELUM ADA |
| **Keuangan: Bayar via Xendit** | — | — | — | — | ❌ BELUM ADA |
| Perizinan: Ajukan izin | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Perizinan: Lihat status | ✅ | — | ✅ | — | ✅ CLEAR |
| Perizinan: Tab filter | ✅ | — | ✅ | — | ✅ CLEAR |
| Kesehatan: Info mendesak | ✅ | — | ✅ | — | ✅ CLEAR |
| Kesehatan: Riwayat pekan | ✅ | — | ✅ | — | ✅ CLEAR |
| Kalender: Detail kegiatan | ✅ | — | ✅ | — | ✅ CLEAR |
| Kalender: Grid visual | — | ⚠️ | — | — | ⚠️ Hardcoded Okt 2023 |
| Profil: Lihat/Edit profil | ✅ | — | ✅ | ✅ | ✅ CLEAR |

**Skor Wali Santri: 18/24 CLEAR** (75%)

---

### 2. ADMIN / WALI KELAS — Status Detail

| Fitur (dari Requirement) | DB? | Dummy? | Klik? | Simpan? | Status |
|:---|:---:|:---:|:---:|:---:|:---:|
| Dashboard: Statistik kelas | ✅ | — | — | — | ✅ CLEAR |
| Dashboard: Aktivitas terbaru | ✅ | — | — | — | ✅ CLEAR |
| Santri: Daftar santri | ✅ | — | — | — | ✅ CLEAR |
| Santri: Tambah santri | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Santri: Hapus santri | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Santri: Filter per kelas | ✅ | — | — | — | ✅ CLEAR |
| Akademik: Input setoran | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Akademik: Riwayat setoran | ✅ | — | — | — | ✅ CLEAR |
| Akademik: Statistik | ✅ | — | — | — | ✅ CLEAR |
| Keuangan: Input transaksi | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Keuangan: Upload foto bukti | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Keuangan: Daftar transaksi | ✅ | — | — | — | ✅ CLEAR |
| Keuangan: Ringkasan saldo | ✅ | — | — | — | ✅ CLEAR |
| **Keuangan: Validasi SPP** | — | — | — | — | ❌ BELUM ADA |
| Perizinan: Setujui/Tolak | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Perizinan: Statistik | ✅ | — | — | — | ✅ CLEAR |
| Kesehatan: Tambah catatan | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Kesehatan: Daftar catatan | ✅ | — | — | — | ✅ CLEAR |
| Kesehatan: Statistik | ✅ | — | — | — | ✅ CLEAR |
| Kalender: Daftar kegiatan | ✅ | — | — | — | ✅ CLEAR |
| Kalender: Tambah event | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| ⚠️ isReadOnly TERBALIK | — | — | — | — | ⚠️ BUG |

**Skor Admin/Wali Kelas: 19/22 CLEAR** (86%)

---

### 3. SUPER ADMIN — Status Detail

| Fitur (dari Requirement) | DB? | Dummy? | Klik? | Simpan? | Status |
|:---|:---:|:---:|:---:|:---:|:---:|
| Dashboard: Monitoring | ✅ | — | — | — | ✅ CLEAR |
| Dashboard: Aktivitas | ✅ | — | — | — | ✅ CLEAR |
| Pengguna: Daftar akun | ✅ | — | — | — | ✅ CLEAR |
| Pengguna: Tambah akun | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Pengguna: Hapus akun | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Pengguna: Reset password | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Pengguna: Link ke santri | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| **Pengguna: Edit akun** | — | — | — | — | ❌ BELUM ADA |
| **Pengguna: Atur hak akses** | — | — | — | — | ❌ BELUM ADA |
| Kelas: Daftar kelas | ✅ | — | — | — | ✅ CLEAR |
| Kelas: Tambah kelas | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Kelas: Jumlah santri | ✅ | — | — | — | ✅ CLEAR |
| Kelas: Wali kelas linked | ✅ | — | — | — | ✅ CLEAR |
| **Kelas: Assign santri** | — | — | — | — | ❌ BELUM ADA |
| **Kelas: Edit/Hapus kelas** | — | — | — | — | ❌ BELUM ADA |
| Pengumuman: CRUD | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| Kalender: CRUD event | ✅ | — | ✅ | ✅ | ✅ CLEAR |
| **Monitoring Xendit** | — | — | — | — | ❌ BELUM ADA |
| **Laporan Export** | — | — | — | — | ❌ BELUM ADA |
| ⚠️ isReadOnly TERBALIK | — | — | — | — | ⚠️ BUG |

**Skor Super Admin: 12/19 CLEAR** (63%)

---

## 🐛 BUG KRITIS DITEMUKAN

> [!CAUTION]
> ### Bug: `isReadOnly` Logic Terbalik!
> Di [admin_dashboard.dart L76-99](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L76-L99):
> - **Wali Kelas** mendapat `isReadOnly: false` → Bisa tambah/edit/hapus **SEMUA**
> - **Super Admin** mendapat `isReadOnly: true` → **TIDAK BISA** tambah/edit/hapus
>
> Ini **TERBALIK** dari requirement. Super Admin seharusnya memiliki Full Access.
> Wali Kelas seharusnya hanya bisa mengelola santri di kelasnya sendiri.

---

## 📋 RINGKASAN KESELURUHAN HAK AKSES vs KODE SAAT INI

| Fitur | Wali Santri | Admin/Wali Kelas | Super Admin | Status |
|:---|:---:|:---:|:---:|:---:|
| Dashboard | ✅ Lihat | ✅ Lihat | ✅ Full | ✅ |
| Data Santri | ✅ Lihat Anaknya | ✅ Kelola Kelasnya | ⚠️ ReadOnly (BUG) | ⚠️ |
| Tahfidz | ✅ Lihat | ✅ Input & Kelola | ⚠️ ReadOnly (BUG) | ⚠️ |
| Keuangan (Jajan) | ✅ Lihat & Top Up | ✅ Input & Upload Bukti | ⚠️ ReadOnly (BUG) | ⚠️ |
| Bukti Foto Transaksi | ⚠️ Icon saja | ✅ Upload | ⚠️ ReadOnly (BUG) | ⚠️ |
| Perizinan | ✅ Ajukan & Lihat | ✅ Verifikasi | ⚠️ ReadOnly (BUG) | ⚠️ |
| Kesehatan | ✅ Lihat | ✅ Kelola | ⚠️ ReadOnly (BUG) | ⚠️ |
| Kalender Kegiatan | ✅ Lihat | ✅ Input | ⚠️ ReadOnly (BUG) | ⚠️ |
| Pengumuman | ✅ Lihat | ✅ Lihat | ✅ Kelola | ✅ |
| Manajemen User | ❌ Tidak Ada | ⚠️ Bisa (BUG) | ✅ Full | ⚠️ |
| Manajemen Kelas | ❌ Tidak Ada | ❌ Tidak Ada | ✅ Full | ✅ |
| Payment Gateway Xendit | ❌ BELUM ADA | ❌ BELUM ADA | ❌ BELUM ADA | ❌ |
| Tagihan SPP | ❌ BELUM ADA | ❌ BELUM ADA | ❌ BELUM ADA | ❌ |
| Export Laporan | ❌ BELUM ADA | ❌ BELUM ADA | ❌ BELUM ADA | ❌ |

---

## 🎯 PRIORITAS PERBAIKAN

> [!IMPORTANT]
> ### Yang Harus Diperbaiki Segera:
> 1. **FIX BUG `isReadOnly` terbalik** — Super Admin harus `false`, Wali Kelas tergantung halaman
> 2. **"Lihat Bukti" foto** — Wali Santri harus bisa melihat foto asli dari Supabase Storage, bukan icon placeholder
> 3. **StatusGrid hafalan** — Hitung otomatis dari jumlah setoran
> 4. **Kalender visual** — Gunakan tanggal saat ini, bukan hardcoded Oktober 2023

> [!NOTE]
> ### Yang Bisa Ditunda (Fitur Baru):
> - Payment Gateway Xendit (Demo) — fitur besar, butuh integrasi
> - Tagihan SPP — terkait Xendit
> - Export Laporan PDF/Excel
> - Edit Akun Wali (form edit)
> - Atur Hak Akses (dropdown role)
> - Assign Santri ke Kelas
> - Edit/Hapus Kelas

---

## Open Questions

> [!IMPORTANT]
> 1. **Bug `isReadOnly` terbalik**: Apakah saya harus langsung fix ini sekarang? Ini membuat Super Admin tidak bisa melakukan aksi CRUD padahal seharusnya Full Access.
> 2. **Fitur baru besar (Xendit, SPP, Export)**: Apakah fitur-fitur ini masih perlu diimplementasikan di fase ini, atau ditunda ke fase berikutnya?
> 3. **Kalender visual**: Apakah cukup menampilkan bulan saat ini secara dinamis, atau perlu navigasi bulan yang bisa diklik?
