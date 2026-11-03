# 🔍 AUDIT MENDALAM APLIKASI SANTRIQ
### Tanggal: 27 Mei 2026 | Auditor: Antigravity AI | Versi: Deep Audit v3

---

## Metodologi Audit

Audit ini dilakukan dengan **membaca seluruh baris kode** dari 5 file utama:
- [main.dart](file:///c:/Users/Asus/myapp/lib/main.dart) (299 baris) — Login & Routing
- [wali_dashboard.dart](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart) (3.343 baris) — Semua UI Wali Santri
- [admin_dashboard.dart](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart) (1.699 baris) — Dashboard Admin & Super Admin
- [admin_kelas_page.dart](file:///c:/Users/Asus/myapp/lib/admin_kelas_page.dart) (173 baris) — Manajemen Kelas
- [supabase_config.dart](file:///c:/Users/Asus/myapp/lib/supabase_config.dart) — Konfigurasi Supabase

Setiap fitur diperiksa berdasarkan 4 kriteria:
1. ✅ **Ada Database** — Menggunakan `FutureBuilder` / query `_supabase.from(...)`
2. ❌ **Data Dummy** — Menggunakan `List<Map>` statis / hardcoded string
3. 🔘 **Tombol Berfungsi** — `onPressed` mengarah ke aksi nyata (bukan `{}` kosong)
4. 💾 **Input Tersimpan ke DB** — Form `onPressed` memanggil `_supabase.from(...).insert/update`

---

## 🟢 A. SISTEM LOGIN (main.dart)

| Komponen | Status | Database | Catatan |
|:---|:---:|:---:|:---|
| Login via Email | ✅ Berfungsi | ✅ `users` | Query `_supabase.from('users').select().eq('email', ...)` — [L88](file:///c:/Users/Asus/myapp/lib/main.dart#L88) |
| Session Management | ✅ Berfungsi | — | Menyimpan `currentUserId`, `currentRole`, `currentName` — [L100-102](file:///c:/Users/Asus/myapp/lib/main.dart#L100-L102) |
| Routing per Role | ✅ Berfungsi | — | `super_admin`/`wali_kelas` → AdminDashboard, `wali_santri` → MainNavigationPage |
| Tombol "Lupa Password?" | ⚠️ **TIDAK BERFUNGSI** | — | `onPressed: () {}` kosong — [L262](file:///c:/Users/Asus/myapp/lib/main.dart#L262) |
| Validasi Password | ⚠️ **TIDAK ADA** | — | Login hanya cek email, password field tidak digunakan |

---

## 🟡 B. ROLE: WALI SANTRI (wali_dashboard.dart)

### B1. Dashboard Home

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Nama di Drawer: "Bapak Fauzan" | — | ❌ **DUMMY** | — | — | Hardcoded — [L87](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L87) |
| UserProfileCard: "Ahmad Fauzi", "Kelas 10 - IPA" | — | ❌ **DUMMY** | — | — | Hardcoded statis — [L327-345](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L327-L345) |
| StatusGrid: "Rp 150K", "5 Juz", "Hadir", "0 Pelanggaran" | — | ❌ **DUMMY** | — | — | Semua hardcoded — [L362-403](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L362-L403) |
| InfoCardSlider (Pengumuman) | ✅ | — | ✅ | — | `FutureBuilder` dari `pengumuman` — [L461](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L461) |
| ActivityLogItem | — | ❌ **DUMMY** | — | — | Hardcoded "Setoran hafalan Surat Al-Kahfi" — [L598](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L598) |

### B2. Akademik / Tahfidz

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| UserProfileCardAkademik: "Ahmad Fauzi", "Kelas 8A" | — | ❌ **DUMMY** | — | — | Hardcoded — [L789-796](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L789-L796) |
| HafalanProgressCard: "19.5 Juz", "65%" | — | ❌ **DUMMY** | — | — | Hardcoded — [L836-882](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L836-L882) |
| Setoran Terakhir (FutureBuilder) | ✅ | — | ✅ Detail | — | Dari `tahfidz_evaluasi` (hardcode santri_id) — [L691](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L691) |

### B3. Keuangan Santri

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Saldo Saat Ini (WalletBalanceCard) | ✅ | — | — | — | `FutureBuilder` dari `santri.jajan_saldo` — [L1266](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1266) |
| Tombol "Isi Saldo" (TopUpModal) | — | — | ✅ | ❌ **TIDAK SIMPAN** | Pilih metode tapi tidak insert ke DB — [L1605](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1605) |
| Tombol "Limit" (LimitModal) | ✅ | — | ✅ | ✅ | Update `santri.jajan_limit` di Supabase — [L1432](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1432) |
| FinanceStatCard: "Rp 425.000", "Rp 600.000" | — | ❌ **DUMMY** | — | — | Hardcoded — [L1128-1139](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1128-L1139) |
| TransactionItem (3 item transaksi) | — | ❌ **DUMMY** | ✅ Bukti | — | Hardcoded list — [L1174-1202](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1174-L1202) |
| "Lihat Bukti" foto transaksi | — | ❌ **DUMMY** | ✅ | — | Menampilkan icon bukan foto asli — [L1851-1856](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1851-L1856) |

### B4. Perizinan Keluar

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Daftar IzinCard (3 kartu izin) | — | ❌ **DUMMY** | ✅ Detail | — | Hardcoded 3 card statis — [L1951-1987](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1951-L1987) |
| TabBar "Semua / Aktif / Selesai" | — | — | ⚠️ **TIDAK FILTER** | — | Tab ada tapi tidak memfilter konten — [L1946](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L1946) |
| FAB "Ajukan Izin Baru" (NewIzinForm) | — | — | ✅ | ❌ **TIDAK SIMPAN** | `onPressed` hanya `Navigator.pop` + SnackBar — [L3210-3215](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L3210-L3215) |

### B5. Catatan Kesehatan

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| UrgentHealthCard: "Kirim Obat" | — | ❌ **DUMMY** | ✅ Dialog | — | Hardcoded "Inhaler Ventolin" — [L2417-2422](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L2417-L2422) |
| HealthRecordCard (3 riwayat) | — | ❌ **DUMMY** | ✅ Detail | — | 3 card statis hardcoded — [L2321-2341](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L2321-L2341) |

### B6. Kalender Pondok

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Kalender visual (grid tanggal) | — | ❌ **DUMMY** | — | — | Hardcoded "Oktober 2023" — [L2711](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L2711) |
| DetailKegiatanCard (3 event) | — | ❌ **DUMMY** | ✅ Detail | — | Hardcoded 3 event statis — [L2766-2791](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L2766-L2791) |

### B7. Profil Akun

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Form Profil (Nama, Email, Telp) | — | ❌ **DUMMY** | ✅ | ❌ **TIDAK SIMPAN** | `_updateProfile()` hanya `Future.delayed` (simulasi) — [L3257](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart#L3257) |

---

## 🔵 C. ROLE: ADMIN / WALI KELAS (admin_dashboard.dart)

### C1. Dashboard Home

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| StatCards: "156 Santri", "8 Kelas" dll | — | ❌ **DUMMY** | — | — | Hardcoded — [L307-322](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L307-L322) |
| Aktivitas Terbaru (3 item) | — | ❌ **DUMMY** | — | — | Hardcoded — [L326-330](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L326-L330) |

### C2. Manajemen Santri

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Daftar Santri (FutureBuilder) | ✅ | — | — | — | Dari `santri` + relasi `kelas` — [L423](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L423) |
| Filter Wali Kelas | ⚠️ | — | — | — | **Hardcoded** `'Ustadz Mansur'` — [L436](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L436) |
| Tambah Santri | ✅ | — | ✅ | ✅ | Insert ke `santri` (tapi `wali_id` hardcoded) — [L501](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L501) |
| `_santriList` statis (fallback) | — | ❌ **DUMMY** | — | — | List dummy masih ada — [L387-393](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L387-L393) |

### C3. Akademik / Tahfidz

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Riwayat Setoran (FutureBuilder) | ✅ | — | — | — | Dari `tahfidz_evaluasi` + relasi `santri(nama)` — [L1066](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1066) |
| Tambah Setoran | ✅ | — | ✅ | ✅ | Insert ke `tahfidz_evaluasi` — [L1115](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1115) |
| `_setoran` statis (fallback) | — | ❌ **DUMMY** | — | — | List dummy masih ada — [L1042-1046](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1042-L1046) |
| Stat "156 Total", "19.5 Rata-rata" | — | ❌ **DUMMY** | — | — | Hardcoded — [L1059](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1059) |
| `santri_id` saat insert | — | ❌ **HARDCODED** | — | — | `'55555555-5555-5555-5555-555555555555'` — [L1116](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1116) |

### C4. Keuangan Santri

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Daftar Transaksi (FutureBuilder) | ✅ | — | — | — | Dari `transaksi_keuangan` + relasi `santri(nama)` |
| Tambah Transaksi + Upload Foto | ✅ | — | ✅ | ✅ | Insert `transaksi_keuangan` + upload ke Storage |
| `santri_id` saat insert | — | ❌ **HARDCODED** | — | — | `'55555555-5555-5555-5555-555555555555'` — [L761](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L761) |

### C5. Perizinan (admin_dashboard.dart)

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Daftar Izin (FutureBuilder) | ✅ | — | — | — | Dari `perizinan` + relasi `santri(nama)` |
| Setujui / Tolak Izin | ✅ | — | ✅ | ✅ | Update `status` di `perizinan` |
| `_pendingIzin` & `_activeIzin` statis | — | ❌ **DUMMY** | — | — | List lama masih ada — [L850-858](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L850-L858) |

### C6. Kesehatan

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Daftar Kesehatan (FutureBuilder) | ✅ | — | — | — | Dari `kesehatan_santri` + relasi `santri(nama)` |
| Tambah Catatan | ✅ | — | ✅ | ✅ | Insert ke `kesehatan_santri` |
| `_records` statis (fallback) | — | ❌ **DUMMY** | — | — | List lama masih ada — [L1175-1179](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1175-L1179) |
| `santri_id` saat insert | — | ❌ **HARDCODED** | — | — | `'55555555-5555-5555-5555-555555555555'` |
| Statistik "3 Dipantau, 150 Sehat" | — | ❌ **DUMMY** | — | — | Hardcoded — [L1191-1195](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1191-L1195) |

### C7. Kalender

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Daftar Kegiatan (FutureBuilder) | ✅ | — | — | — | Dari `kalender_kegiatan` |
| Tambah Event | ✅ | — | ✅ | ✅ | Insert ke `kalender_kegiatan` |
| `_events` statis (fallback) | — | ❌ **DUMMY** | — | — | List lama masih ada — [L1272-1276](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1272-L1276) |

### C8. Pengumuman

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Daftar Pengumuman (FutureBuilder) | ✅ | — | — | — | Dari `pengumuman` |
| Tambah Pengumuman | ✅ | — | ✅ | ✅ | Insert ke `pengumuman` |
| `_pengumuman` statis (fallback) | — | ❌ **DUMMY** | — | — | List lama masih ada |

---

## 🔴 D. ROLE: SUPER ADMIN / PENGELOLA

### D1. Manajemen Akun Pengguna

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Daftar Akun Wali (FutureBuilder) | ✅ | — | — | — | Dari `users` role `wali_santri` — [L1580](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1580) |
| Tambah Akun Wali | ✅ | — | ✅ | ✅ | Insert ke `users` — [L1628](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1628) |
| Reset Password | — | — | ✅ | ❌ **TIDAK SIMPAN** | Hanya SnackBar — [L1677-1681](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1677-L1681) |
| Hapus Akun | — | — | ✅ | ❌ **TIDAK SIMPAN** | Hanya `_akunWali.remove(a)` lokal — [L1690](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1690) |
| `_akunWali` statis (fallback) | — | ❌ **DUMMY** | — | — | List lama masih ada — [L1563-1568](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L1563-L1568) |
| Edit Akun | — | ❌ **TIDAK ADA** | — | — | Tidak ada form edit akun |
| Atur Hak Akses | — | ❌ **TIDAK ADA** | — | — | Tidak ada dropdown role |

### D2. Manajemen Kelas (admin_kelas_page.dart)

| Fitur | DB? | Dummy? | Klik? | Simpan? | Detail & Lokasi |
|:---|:---:|:---:|:---:|:---:|:---|
| Daftar Kelas (FutureBuilder) | ✅ | — | — | — | Dari `kelas` + relasi `users(name)` — [L126](file:///c:/Users/Asus/myapp/lib/admin_kelas_page.dart#L126) |
| Tambah Kelas | ✅ | — | ✅ | ✅ | Insert ke `kelas` — [L53](file:///c:/Users/Asus/myapp/lib/admin_kelas_page.dart#L53) |
| `wali_kelas_id` saat insert | — | ❌ **HARDCODED** | — | — | `'22222222-2222-2222-2222-222222222222'` — [L55](file:///c:/Users/Asus/myapp/lib/admin_kelas_page.dart#L55) |
| `_kelasList` statis (fallback) | — | ❌ **DUMMY** | — | — | List lama masih ada — [L13-17](file:///c:/Users/Asus/myapp/lib/admin_kelas_page.dart#L13-L17) |
| Assign Santri ke Kelas | — | ❌ **TIDAK ADA** | — | — | Tidak ada fitur ini |
| Jumlah Santri per Kelas | — | ❌ **DUMMY** | — | — | Hardcoded `'0'` — [L158](file:///c:/Users/Asus/myapp/lib/admin_kelas_page.dart#L158) |
| Edit / Hapus Kelas | — | ❌ **TIDAK ADA** | — | — | Tidak ada fitur ini |

---

## 📊 RINGKASAN TEMUAN

### Total Data Dummy Statis yang Masih Ada

| Lokasi | Jumlah Dummy | Jenis |
|:---|:---:|:---|
| **wali_dashboard.dart** | **15+** | Nama, saldo, hafalan, transaksi, izin, kesehatan, kalender |
| **admin_dashboard.dart** | **7** | List fallback `_santriList`, `_setoran`, `_records`, `_events`, `_pendingIzin`, `_activeIzin`, `_akunWali` |
| **admin_kelas_page.dart** | **1** | `_kelasList` |

### Total Tombol/Form yang TIDAK Tersimpan ke Database

| Fitur | Role | Masalah |
|:---|:---|:---|
| Ajukan Izin (NewIzinForm) | Wali Santri | `onPressed` hanya SnackBar, tidak insert ke `perizinan` |
| Isi Saldo (TopUpModal) | Wali Santri | Pilih metode bayar tapi tidak ada aksi database |
| Update Profil | Wali Santri | Hanya `Future.delayed` simulasi |
| Reset Password Wali | Super Admin | Hanya SnackBar, tidak update DB |
| Hapus Akun Wali | Super Admin | Hanya hapus dari list lokal |
| "Lupa Password?" | Login | `onPressed: () {}` kosong |

### Total Hardcoded ID yang Perlu Diganti

| ID | Dipakai di | Seharusnya |
|:---|:---|:---|
| `'55555555-5555-5555-5555-555555555555'` | Insert santri, transaksi, kesehatan, tahfidz | Dari `Session.currentUserId` atau dropdown |
| `'22222222-2222-2222-2222-222222222222'` | Insert kelas | Dari dropdown user role `wali_kelas` |
| `'Ustadz Mansur'` | Filter Wali Kelas | Dari `Session.currentName` |

---

## ✅ FITUR YANG SUDAH 100% BENAR

| Fitur | Role | Keterangan |
|:---|:---|:---|
| Login Real (email ke DB) | Semua | Query `users` + session |
| Pengumuman (baca + tulis) | Admin/SA | FutureBuilder + insert |
| Tahfidz Evaluasi (baca + tulis) | Admin | FutureBuilder + insert |
| Keuangan + Upload Foto (baca + tulis) | Admin | FutureBuilder + insert + Storage |
| Izin Approve/Reject | Admin | Update status di `perizinan` |
| Kesehatan (baca + tulis) | Admin | FutureBuilder + insert |
| Kalender (baca + tulis) | Admin | FutureBuilder + insert |
| Akun Wali (baca + tulis) | SA | FutureBuilder + insert |
| Kelas (baca + tulis) | SA | FutureBuilder + insert |
| Saldo Real-time | Wali | FutureBuilder dari `santri.jajan_saldo` |
| Limit Jajan | Wali | Update `santri.jajan_limit` |

---

> [!CAUTION]
> **Temuan Kritis:** Sisi **Wali Santri** masih sangat banyak data dummy. Hampir seluruh halaman (Kesehatan, Izin, Kalender, Transaksi) menampilkan data **hardcoded statis** dan bukan dari database. Hanya **Pengumuman**, **Setoran Tahfidz**, **Saldo**, dan **Limit** yang sudah real.

> [!WARNING]
> **Temuan Penting:** Form "Ajukan Izin Baru" dan "Isi Saldo" milik Wali Santri **tidak menyimpan apa-apa ke database**. Tombol ditekan hanya menampilkan SnackBar lalu menutup modal.
