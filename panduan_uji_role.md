# Panduan Uji Coba Aplikasi SantriQ (Mulai dari 0)

Dokumen ini berisi panduan pengujian terstruktur untuk menguji **seluruh fitur** pada aplikasi **SantriQ** dari keadaan database bersih (*fresh start*). Semua data lama telah dibersihkan, dan kita hanya menyisakan satu akun Super Admin utama untuk memulai alur pendaftaran data secara mandiri.

> [!IMPORTANT]
> **Satu-satunya akun yang aktif saat ini adalah Super Admin:**
> * **Email:** `admin@santriq.com`
> * **Password / No. HP:** `123456`

---

## 🛠️ Langkah-Langkah Pengujian Komprehensif (End-to-End)

```mermaid
graph TD
    A["1. Login Super Admin"] --> B["2. Buat Akun Baru Wali Kelas & Wali Santri"]
    B --> C["3. Buat Kelas & Hubungkan Wali Kelas"]
    C --> D["4. Tambah Santri Baru & Hubungkan Wali Santri"]
    D --> E["5. Buat Pengumuman & Kalender Kegiatan"]
    E --> F["6. Login Wali Kelas & Input Akademik / Sehat"]
    F --> G["7. Login Wali Santri & Ajukan Izin / Atur Saldo"]
    G --> H["8. Login Wali Kelas & Setujui Izin"]
    H --> I["9. Login Super Admin & Validasi Laporan / Audit Log"]
```

---

### 🟪 BAGIAN 1: Skenario Super Admin (Inisialisasi Sistem dari Nol)

#### 1. Login Pertama
1. Jalankan aplikasi SantriQ pada HP atau emulator yang terhubung.
2. Masuk menggunakan email `admin@santriq.com` dengan password `123456`.
3. Pastikan Anda diarahkan ke **Dashboard Super Admin** yang menampilkan status global (semua bernilai 0 / kosong saat ini).

#### 2. Membuat Akun Baru (Wali Kelas & Wali Santri)
1. Buka Drawer (ikon menu garis tiga di kiri atas) -> Pilih **Lainnya** -> **Manajemen User / Wali** (mengarahkan ke [admin_dashboard.dart](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L2257)).
2. Tekan tombol **Tambah Akun** (ikon Floating Action Button atau tombol Tambah).
3. Buat akun **Wali Kelas** baru:
   * **Nama:** `Ustadz Baru`
   * **Email:** `ustadzbaru@santriq.com`
   * **Role:** Pilih `Wali Kelas` (wali_kelas)
   * **Password/No. HP:** `123456`
   * Simpan akun tersebut.
4. Tekan tombol **Tambah Akun** lagi, buat akun **Wali Santri** baru:
   * **Nama:** `Wali Baru`
   * **Email:** `walibaru@santriq.com`
   * **Role:** Pilih `Wali Santri` (wali_santri)
   * **Password/No. HP:** `123456`
   * Simpan akun tersebut.

#### 3. Membuat Kelas & Menghubungkan Wali Kelas
1. Buka Drawer -> Pilih **Manajemen Kelas** (mengarahkan ke [admin_kelas_page.dart](file:///c:/Users/Asus/myapp/lib/admin_kelas_page.dart)).
2. Tekan tombol **Tambah Kelas**.
3. Buat kelas baru:
   * **Nama Kelas:** `Kelas 10 - Unggulan`
   * **Wali Kelas:** Pilih `Ustadz Baru` (yang baru saja Anda buat)
   * Simpan kelas tersebut.

#### 4. Menambahkan Santri Baru & Menghubungkan Wali Santri
1. Kembali ke Dashboard utama -> Pilih tab **Santri** pada navigasi bawah.
2. Tekan tombol **Tambah** di kanan atas.
3. Isi data santri baru:
   * **Nama Santri:** `Santri Baru`
   * **Nama Wali Santri:** Pilih `Wali Baru` (yang baru saja Anda buat)
   * **Kelas:** Pilih `Kelas 10 - Unggulan`
   * **Asrama & Kamar:** Pilih salah satu asrama (misal: "Asrama Abu Bakar, Kamar 01")
   * Tekan **Simpan Santri**.

#### 5. Membuat Pengumuman & Kalender Kegiatan
1. Buka Drawer -> **Lainnya** -> **Kalender Kegiatan**.
2. Tekan **Tambah Kegiatan**:
   * **Judul:** `Pekan Ujian Semester`
   * **Kategori / Detail:** `Ujian lisan dan tulis`
   * Simpan kegiatan tersebut.
3. Buka Drawer -> **Lainnya** -> **Pengumuman**.
4. Tekan **Tambah Pengumuman** (ikon +):
   * **Judul:** `Pengumuman Libur Semester`
   * **Kategori:** Pilih `Informasi`
   * **Isi:** `Libur semester genap dimulai tanggal 15 Juni.`
   * Simpan pengumuman.
5. **Logout:** Buka Drawer -> Pilih **Logout** di bagian bawah.

---

### 🟩 BAGIAN 2: Skenario Wali Kelas (Ustadz Baru)

#### 1. Login Wali Kelas
1. Masuk menggunakan email `ustadzbaru@santriq.com` dengan password `123456`.
2. Pastikan Anda diarahkan ke **Dashboard Wali Kelas** (terlihat tulisan *Dashboard Wali Kelas* atau *Dashboard Admin* di atas).
3. Verifikasi statistik:
   * *Santri Kelas* = 1
   * *Kelas Diampu* = 1
   * *Saldo Kelas* = Rp 150.000 (saldo default bawaan santri baru)
   * *Izin Aktif* = 0

#### 2. Memeriksa Data Santri Kelas
1. Tekan tab **Santri** pada navigasi bawah.
2. Anda harus melihat nama `Santri Baru`.
3. Verifikasi bahwa **tidak ada tombol Tambah** di kanan atas (karena Wali Kelas dilarang melakukan CRUD santri baru secara langsung).
4. Tap nama `Santri Baru` untuk membuka halaman **Detail Santri**. Jelajahi tab-tab di dalamnya (Hafalan, Keuangan, Izin, Sehat). Semuanya masih kosong/bawaan awal.

#### 3. Menginput Progres Tahfidz (Hafalan)
1. Buka tab **Lainnya** -> **Akademik & Tahfidz**.
2. Tekan tombol tambah setoran hafalan:
   * **Pilih Santri:** `Santri Baru`
   * **Nama Surah:** `An-Naba`
   * **Ayat:** `1-10`
   * **Nilai:** Pilih `Mumtaz`
   * Simpan data tersebut.

#### 4. Menginput Laporan Kesehatan
1. Buka tab **Lainnya** -> **Catatan Kesehatan**.
2. Tekan tambah catatan kesehatan:
   * **Pilih Santri:** `Santri Baru`
   * **Keluhan:** `Pusing dan Flu Ringan`
   * **Tindakan:** `Diberikan obat flu dan diistirahatkan di UKS`
   * **Status:** Pilih `Dipantau`
   * Simpan catatan.

#### 5. Logout Wali Kelas
1. Buka Drawer -> Pilih **Logout**.

---

### 🟦 BAGIAN 3: Skenario Wali Santri (Wali Baru)

#### 1. Login Wali Santri
1. Masuk menggunakan email `walibaru@santriq.com` dengan password `123456`.
2. Anda harus masuk ke **Dashboard Wali Santri**.
3. Verifikasi bahwa Anda melihat profil anak Anda `Santri Baru` di bagian atas, lengkap dengan kelasnya `Kelas 10 - Unggulan`.

#### 2. Memeriksa Pengumuman & Kesehatan Anak
1. Di halaman utama, geser slider **Informasi Terkini** untuk memastikan pengumuman `Pengumuman Libur Semester` yang dibuat Super Admin tadi muncul.
2. Tekan tab **Sehat** di navigasi bawah. Pastikan catatan kesehatan anak Anda `Pusing dan Flu Ringan` yang diinput Wali Kelas tadi muncul secara real-time.

#### 3. Mengatur Saldo & Limit Uang Jajan
1. Tekan kartu **Saldo** (atau tab **Keuangan**).
2. Anda akan melihat saldo awal Rp 150.000.
3. Tekan tombol **Limit Uang Jajan**:
   * Ubah limit jajan harian menjadi `Rp 25.000`.
   * Simpan, dan pastikan limit jajan ter-update.
4. *(Opsional)* Jika ingin menguji top up virtual, tekan tombol **Top Up** untuk memicu integrasi Xendit sandbox.

#### 4. Membayar Tagihan SPP
1. Tekan tab **Tagihan** di navigasi bawah.
2. Jika ada tagihan yang dibuat oleh sistem/admin, ketuk tombol **Bayar** untuk diarahkan ke simulasi pembayaran Xendit.

#### 5. Mengajukan Perizinan Keluar Pondok
1. Tekan tab **Izin** di navigasi bawah.
2. Tekan tombol **Ajukan Izin**.
3. Isi data perizinan:
   * **Tanggal Keluar:** (Pilih tanggal hari ini atau besok)
   * **Tanggal Kembali:** (Pilih tanggal 3 hari ke depan)
   * **Alasan:** `Menghadiri acara pernikahan keluarga`
   * Kirim pengajuan izin.
4. Verifikasi bahwa status pengajuan Anda sekarang adalah **Menunggu Persetujuan** (Pending).

#### 6. Logout Wali Santri
1. Buka Drawer -> Pilih **Logout**.

---

### 🟩 BAGIAN 4: Skenario Wali Kelas - Verifikasi & Cetak Laporan

#### 1. Login Kembali
1. Masuk menggunakan email `ustadzbaru@santriq.com` dengan password `123456`.

#### 2. Menyetujui Pengajuan Izin
1. Tekan tab **Izin** pada navigasi bawah.
2. Anda akan melihat pengajuan izin dari `Santri Baru` dengan alasan `Menghadiri acara pernikahan keluarga`.
3. Tekan tombol **Setujui** untuk mengizinkan santri tersebut pulang sementara waktu.
4. Pastikan status izin berubah menjadi disetujui.

#### 3. Mengekspor Laporan PDF Kelas
1. Masuk ke tab **Lainnya** -> Tekan tombol **Laporan Aktivitas / Export Laporan PDF**.
2. Tunggu proses pembuatan PDF hingga selesai, lalu simpan berkas laporan PDF kelas Anda (berisi data rekap Tahfidz, Kesehatan, dan Keuangan santri kelas Anda).
3. Buka Drawer -> Pilih **Logout**.

---

### 🟪 BAGIAN 5: Skenario Super Admin - Validasi Log & Tutup Buku

#### 1. Login Kembali
1. Masuk menggunakan email `admin@santriq.com` dengan password `123456`.

#### 2. Memeriksa Audit Log & Xendit
1. Masuk ke Drawer -> **Lainnya** -> **Log Audit / Aktivitas Seluruh Pengguna** (mengarahkan ke [admin_dashboard.dart](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L4172)).
2. Verifikasi bahwa log aktivitas mencatat semua transaksi keuangan, evaluasi kesehatan, dan setoran hafalan yang baru saja dilakukan oleh akun-akun di atas secara real-time.
3. Buka Drawer -> **Lainnya** -> **Monitoring Xendit** (mengarahkan ke [admin_dashboard.dart](file:///c:/Users/Asus/myapp/lib/admin_dashboard.dart#L2599)). Pastikan tab riwayat transaksi pembayaran SPP terekam dengan baik.

#### 3. Mengekspor Laporan Global PDF
1. Masuk ke halaman Home -> Tekan tombol ekspor laporan global untuk mengunduh rekapitulasi data seluruh pesantren.

---

## 📋 Checklist Hasil Akhir Pengujian (E2E Validation Checklist)

Pastikan semua tanda centang di bawah ini berhasil diselesaikan:

- [ ] Login berhasil dengan Super Admin (`admin@santriq.com`).
- [ ] Wali Kelas baru (`ustadzbaru@santriq.com`) berhasil didaftarkan.
- [ ] Wali Santri baru (`walibaru@santriq.com`) berhasil didaftarkan.
- [ ] Kelas baru didirikan dan terhubung ke Wali Kelas baru.
- [ ] Santri baru dimasukkan ke kelas dan dihubungkan ke Wali Santri baru.
- [ ] Pengumuman dan Kalender kegiatan baru berhasil ditambahkan oleh Super Admin.
- [ ] Wali Kelas berhasil masuk dan statistik terfilter hanya untuk kelasnya.
- [ ] Input hafalan (tahfidz) dan status kesehatan santri berhasil dilakukan oleh Wali Kelas.
- [ ] Wali Santri berhasil masuk dan hanya melihat profil anak kandungnya.
- [ ] Informasi pengumuman dan riwayat kesehatan anak tampil di akun Wali Santri.
- [ ] Wali Santri berhasil mengubah limit uang jajan dan mengajukan izin keluar.
- [ ] Wali Kelas dapat melihat pengajuan izin tersebut dan menyetujuinya.
- [ ] Pembuatan berkas laporan PDF oleh Wali Kelas berhasil dijalankan.
- [ ] Super Admin dapat melihat riwayat aktivitas (audit log) atas semua inputan di atas.
