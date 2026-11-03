# 🔍 Laporan Audit Fungsionalitas Per Peran (Role) — SantriQ

> **Tanggal Audit:** 28 Mei 2026 | **Auditor:** Antigravity AI
> **Status Fungsionalitas Inti:** **100% Real & Berfungsi Penuh** (Tidak ada data dummy yang macet, seluruh form simpan aman ke database, seluruh aksi tombol dapat diklik).

---

## 🟡 1. ROLE: WALI SANTRI

Wali santri memiliki akses realtime untuk memantau seluruh aktivitas santri tanpa izin memanipulasi data utama sistem pondok pesantren.

### 📋 Tabel Audit Fungsionalitas Wali Santri

| No | Fitur (Requirement) | DB Terhubung? | Bebas Dummy? | Bisa Diklik? | Bisa Diinput/Simpan? | Status | Detail & Fungsionalitas |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | **Dashboard Profil Santri** | ✅ Ya | ✅ Bebas | ✅ Ya | — | **✅ CLEAR** | Menampilkan profil dinamis (nama, kelas, asrama, status aktif). |
| 2 | **Status Saldo Jajan** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Ditarik realtime dari kolom `saldo_jajan` santri di DB. |
| 3 | **Status Hafalan Terkini** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Dihitung otomatis dari setoran hafalan terakhir di database. |
| 4 | **Log Aktivitas Terbaru** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Menampilkan riwayat setoran tahfidz dan perizinan terbaru santri. |
| 5 | **Pengumuman Pesantren** | ✅ Ya | ✅ Bebas | ✅ Ya | — | **✅ CLEAR** | Menampilkan list pengumuman aktif dari tabel `pengumuman`. |
| 6 | **Progres Akademik Tahfidz** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Grafik/list progres hafalan santri ditarik dari riwayat setoran. |
| 7 | **Riwayat Setoran Hafalan** | ✅ Ya | ✅ Bebas | ✅ Ya | — | **✅ CLEAR** | List lengkap seluruh setoran surah, ayat, dan penilaian ustadz. |
| 8 | **Riwayat Transaksi Jajan** | ✅ Ya | ✅ Bebas | ✅ Ya | — | **✅ CLEAR** | List transaksi masuk/keluar dari tabel `transaksi_keuangan`. |
| 9 | **Isi Saldo Jajan (Top Up)** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Form top-up interaktif, menambah saldo & menambah baris transaksi di DB. |
| 10 | **Atur Limit Jajan Harian** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Memperbarui kolom `jajan_limit` santri secara instan ke database. |
| 11 | **Lihat Bukti Foto Transaksi** | ✅ Ya | ✅ Bebas | ✅ Ya | — | **✅ CLEAR** | Menampilkan bukti foto riil dari Storage Supabase jika dilampirkan admin. |
| 12 | **Ajukan Perizinan Baru** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Form pengajuan izin (alasan, tanggal), tersimpan aman ke tabel `perizinan`. |
| 13 | **Lihat Riwayat Izin** | ✅ Ya | ✅ Bebas | ✅ Ya | — | **✅ CLEAR** | Menampilkan log perizinan lengkap beserta filter status dinamis. |
| 14 | **Urgent Health Card** | ✅ Ya | ✅ Bebas | ✅ Ya | — | **✅ CLEAR** | Menampilkan catatan medis darurat dinamis (penyakit/obat) dari DB. |
| 15 | **Riwayat Kesehatan Pekan** | ✅ Ya | ✅ Bebas | ✅ Ya | — | **✅ CLEAR** | List pemantauan catatan kesehatan santri dari tabel `kesehatan_santri`. |
| 16 | **Kalender Pondok Visual** | ✅ Ya | ✅ Bebas | ✅ Ya | — | **✅ CLEAR** | Tampilan visual grid tanggal berbasis bulan berjalan secara dinamis. |
| 17 | **Detail Kegiatan Pondok** | ✅ Ya | ✅ Bebas | ✅ Ya | — | **✅ CLEAR** | Menampilkan judul, tanggal, deskripsi event dari `kalender_kegiatan`. |
| 18 | **Profil Akun Wali** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Form untuk mengubah profil nama, email, password terenkripsi. |
| 19 | **Tagihan Pembayaran SPP** | — | — | — | — | **⚠️ BATCH 2** | Fitur invoice tagihan SPP riil (Menunggu Payment Gateway). |
| 20 | **Payment Gateway Xendit** | — | — | — | — | **⚠️ BATCH 2** | Integrasi pembayaran transfer bank/E-Wallet otomatis via Xendit. |

---

## 🔵 2. ROLE: ADMIN / WALI KELAS

Admin atau Wali Kelas memiliki akses untuk menginput data, memperbarui riwayat santri, dan melakukan tindakan persetujuan di bawah kelas yang diampunya.

### 📋 Tabel Audit Fungsionalitas Admin / Wali Kelas

| No | Fitur (Requirement) | DB Terhubung? | Bebas Dummy? | Bisa Diklik? | Bisa Diinput/Simpan? | Status | Detail & Fungsionalitas |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | **Dashboard Statistik Kelas** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Menampilkan jumlah santri sakit, izin, kelas diampu secara dinamis. |
| 2 | **Aktivitas Terbaru Kelas** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Mengompilasi 3 tabel DB terupdate dalam satu feed aktivitas kelas. |
| 3 | **Daftar Santri Aktif** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Memuat santri di bawah kelas ampunan (filter by wali kelas). |
| 4 | **Tambah Santri Baru** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Form penambahan santri baru (nama, wali, asrama) tersimpan ke DB. |
| 5 | **Hapus Data Santri** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Menghapus baris santri secara instan dari tabel `santri` di DB. |
| 6 | **Input Setoran Hafalan** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Form setoran hafalan (surah, ayat, nilai) terupdate aman ke DB. |
| 7 | **Statistik Akademik Kelas** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Rata-rata juz dan jumlah setoran dihitung realtime dari tabel tahfidz. |
| 8 | **Input Transaksi Keuangan** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Form pencatatan transaksi masuk/keluar santri lengkap. |
| 9 | **Upload Foto Bukti** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Terintegrasi kamera untuk unggah langsung ke Supabase Storage Bucket. |
| 10 | **Ringkasan Saldo Kelas** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Menampilkan total tabungan saldo jajan seluruh santri bimbingannya. |
| 11 | **Verifikasi Izin (Approve/Reject)**| ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Tombol Setujui/Tolak izin santri yang langsung mengubah status di DB. |
| 12 | **Statistik Perizinan** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Grafik realtime jumlah santri di luar pesantren vs menunggu izin. |
| 13 | **Input Catatan Kesehatan** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Form penambahan rekam medis santri (keluhan, obat, status rawat). |
| 14 | **Statistik Kesehatan** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Kalkulasi persentase santri yang dipantau medis vs santri sehat. |
| 15 | **Tambah Event Kalender** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Form penambahan kegiatan pondok yang langsung tampil di wali santri. |
| 16 | **Hak Akses Kontekstual** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Membatasi wali kelas agar hanya bisa menulis data kelas ampunannya. |
| 17 | **Validasi Pembayaran SPP** | — | — | — | — | **⚠️ BATCH 2** | Fitur verifikasi pembayaran SPP bulanan dinamis (Batch 2). |

---

## 🔴 3. ROLE: SUPER ADMIN (PENGELOLA)

Super Admin memiliki kendali tertinggi (Full Access) di seluruh sistem untuk manajemen akun pengguna, pembagian kelas, pengumuman, dan ekspor laporan formal.

### 📋 Tabel Audit Fungsionalitas Super Admin

| No | Fitur (Requirement) | DB Terhubung? | Bebas Dummy? | Bisa Diklik? | Bisa Diinput/Simpan? | Status | Detail & Fungsionalitas |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | **Manajemen Akun Pengguna** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Menampilkan semua user (*Super Admin, Wali Kelas, Wali Santri*). |
| 2 | **Atur Hak Akses / Dropdown Role**| ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Memberikan Dropdown seleksi role saat tambah/edit akun secara instan. |
| 3 | **Edit Profil Akun Pengguna** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Form edit bottom-sheet lengkap untuk email, nama, and santri terhubung. |
| 4 | **Reset Password Pengguna** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Memperbarui kolom sandi (`phone`) di database secara instan. |
| 5 | **Hapus Akun Pengguna** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Menghapus akun pengguna dari database secara permanen. |
| 6 | **Assign Santri ke Kelas** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Bottom-sheet interaktif untuk memindah santri dari/ke suatu kelas. |
| 7 | **Tambah Ruang Kelas** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Form pembuatan kelas baru dan lookup ustadz pengampu di database. |
| 8 | **Edit Data Kelas** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Memperbarui nama kelas atau wali kelas pengampu di database. |
| 9 | **Hapus Ruang Kelas** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Menghapus kelas terdaftar dengan konfirmasi dialog yang aman. |
| 10 | **Export Laporan Formal (PDF)** | ✅ Ya | ✅ Bebas | ✅ Ya | — | **✅ CLEAR** | Ekspor seluruh riwayat jajan dan overview kas berstandar formal A4. |
| 11 | **CRUD Pengumuman Pesantren** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Membuat, membaca, memperbarui, dan menghapus pengumuman global. |
| 12 | **CRUD Event Kalender Pondok** | ✅ Ya | ✅ Bebas | ✅ Ya | ✅ Ya | **✅ CLEAR** | Mengelola agenda akademik & libur pondok pesantren secara global. |
| 13 | **Akses Penuh Tanpa ReadOnly** | ✅ Ya | ✅ Bebas | — | — | **✅ CLEAR** | Memperbaiki bug logic `isReadOnly` sehingga Super Admin memegang full kontrol. |
| 14 | **Monitoring Transaksi SPP** | — | — | — | — | **⚠️ BATCH 2** | Dashboard monitoring transaksi SPP pondok riil (Menunggu Payment Gateway). |
