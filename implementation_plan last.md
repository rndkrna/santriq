SAYA# Perbaikan Komprehensif Aplikasi SantriQ

Berdasarkan analisis menyeluruh terhadap seluruh kode dan database, berikut adalah daftar bug/masalah yang ditemukan beserta rencana perbaikan.

## Daftar Bug & Perbaikan

### 1. Super Admin: Error Tambah/Edit Nama Santri
**Masalah:** Form tambah santri menggunakan input teks manual untuk kelas dan wali santri, menyebabkan error jika nama tidak cocok persis.
**Perbaikan:** Ubah menjadi dropdown yang mengambil data dari database (`kelas` dan `users`).

---

### 2. Pengumuman: Bug Warning di Tampilan Wali Santri
**Masalah:** Pengumuman di wali santri (`InfoCardSlider`) tidak menangani null-safety dengan baik — field `kategori` bisa `null` dan menyebabkan warning.
**Perbaikan:** Tambahkan pengecekan null yang lebih robust pada InfoCardSlider.

---

### 3. Wali Santri: Gagal Ajukan Izin di Akun Baru
**Masalah:** Saat ajukan izin, form mencari `santri` yang terhubung via `wali_santri_id`. Jika santri belum terhubung ke wali, maka gagal. Ini terjadi karena saat superadmin tambah santri, wali santri harus dimasukkan manual (typo = gagal link).
**Perbaikan:** Sudah diperbaiki melalui fix #1 (dropdown wali santri). Juga tampilkan pesan error yang jelas jika santri belum terhubung.

---

### 4. Wali Santri: Tombol Hamburger/Kembali Belum Berfungsi
**Masalah:** Di halaman Kalender, ada tombol `arrow_back` yang `onPressed: () {}` (kosong). Semua halaman yang memiliki hamburger menu sudah bekerja via drawer, tapi back button kosong.
**Perbaikan:** Hubungkan tombol back ke `Navigator.pop()` atau hapus jika sudah ada hamburger menu.

---

### 5. Keuangan Wali Santri: Hanya Boleh Keluarkan Duit
**Masalah:** Tombol "Isi Saldo" di `WalletBalanceCard` memungkinkan top-up, yang seharusnya hanya admin. Wali santri seharusnya hanya bisa melihat saldo dan pengeluaran. Tombol tambah menimbulkan warning.
**Perbaikan:** Ubah "Isi Saldo" menjadi menampilkan info bahwa top-up harus melalui admin. Hapus fungsi top-up dari wali santri.

---

### 6. Wali Kelas: Tolak Perizinan Harus Ada Alasan
**Masalah:** Saat wali kelas menolak izin, langsung update status tanpa minta alasan penolakan. Di sisi wali santri, tidak ada keterangan alasan ditolak.
**Perbaikan:** 
- Tambahkan kolom `alasan_tolak` di tabel `perizinan` (✅ sudah ditambahkan)
- Tampilkan dialog input alasan saat klik "Tolak"
- Tampilkan alasan di `IzinCard` wali santri

---

### 7. Wali Kelas: Tidak Boleh Tambah Pengumuman
**Masalah:** `AdminPengumumanPage` tidak membedakan role, siapapun bisa tambah pengumuman.
**Perbaikan:** Tambahkan parameter `role` ke `AdminPengumumanPage`, hanya tampilkan FAB jika `super_admin`.

---

### 8. Wali Kelas: Tidak Boleh Tambah Santri
**Masalah:** `AdminSantriPage` menampilkan tombol "Tambah" untuk semua role yang bukan readOnly. 
**Perbaikan:** Hanya tampilkan tombol "Tambah" jika role = `super_admin`. Wali kelas hanya bisa melihat daftar santri yang ada di kelasnya.

---

### 9. Wali Kelas: Tampilan Santri Hanya Daftar Kelas yang Diampu
**Masalah:** Filter wali kelas di `AdminSantriPage` menggunakan `k['wali_kelas']` yang merupakan kolom yang TIDAK ADA di tabel `kelas` (hanya ada `wali_kelas_id`).
**Perbaikan:** Ubah query dan filter untuk menggunakan `wali_kelas_id` dan bandingkan dengan `Session.currentUserId`.

---

### 10. Kesehatan: Dropdown Santri Bukan Input Manual
**Masalah:** Form tambah kesehatan menggunakan TextField manual untuk nama santri, rawan typo.
**Perbaikan:** Ubah menjadi dropdown yang mengambil daftar santri dari database. Jika role wali_kelas, filter hanya santri di kelasnya.

---

### 11. Kesehatan: Ubah Placeholder Tindakan
**Masalah:** Hint text "Contoh: Paracetamol 500mg" tidak sesuai konteks pondok.
**Perbaikan:** Ubah menjadi "Istirahat di Ruang UKS".

---

### 12. Super Admin: Tambah Santri ke Kelas + Dropdown Wali Kelas
**Masalah:** Di `AdminKelasPage`, dialog tambah/edit kelas menggunakan input manual untuk wali kelas.
**Perbaikan:** Ubah menjadi dropdown yang mengambil list user dengan role `wali_kelas`. Fitur assign santri sudah ada via `_showAssignSantriDialog`.

---

### 13. Super Admin: Tambah Santri - Kelas Harus Dropdown
**Masalah:** Di form tambah santri, kelas diinput manual (TextField).
**Perbaikan:** Ubah menjadi dropdown kelas dari database.

## Proposed Changes

### Database (Supabase)
- ✅ `ALTER TABLE perizinan ADD COLUMN alasan_tolak text;` — sudah dieksekusi

### [MODIFY] [admin_dashboard.dart](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart)
- Fix #1: Tambah santri dengan dropdown kelas dan wali santri
- Fix #6: Dialog alasan tolak perizinan + simpan `alasan_tolak`
- Fix #7: Pengumuman hanya super_admin yang bisa tambah
- Fix #8: Wali kelas tidak bisa tambah santri
- Fix #9: Filter santri wali kelas berdasarkan `wali_kelas_id` bukan `wali_kelas`
- Fix #10: Kesehatan menggunakan dropdown santri
- Fix #11: Ubah hint tindakan

### [MODIFY] [admin_kelas_page.dart](file:///c:/Users/Asus/myapp/lib/admin_kelas_page.dart)
- Fix #12: Dropdown wali kelas di form tambah/edit kelas

### [MODIFY] [wali_dashboard.dart](file:///c:/Users/Asus/myapp/lib/wali_dashboard.dart)
- Fix #2: Null safety pengumuman
- Fix #4: Tombol back berfungsi
- Fix #5: Hapus "Isi Saldo" di wali santri, ganti jadi info
- Fix #6: Tampilkan alasan ditolak di IzinCard

## Verification Plan

### Automated Tests
- `flutter analyze` untuk memastikan tidak ada error/warning
- Hot restart dan test manual di Chrome


