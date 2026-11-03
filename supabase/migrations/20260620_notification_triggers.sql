-- ============================================================
-- NOTIFIKASI OTOMATIS - DATABASE TRIGGERS
-- ============================================================
-- Jalankan SQL ini di Supabase SQL Editor (https://supabase.santriq.cloud)
-- Tidak perlu mengubah kode Flutter apapun.
-- ============================================================

-- ============================================================
-- 1. HELPER FUNCTION: create_notifikasi
-- Reusable function untuk insert ke tabel notifikasi
-- ============================================================
CREATE OR REPLACE FUNCTION create_notifikasi(
  p_user_id UUID DEFAULT NULL,
  p_role_target TEXT DEFAULT NULL,
  p_title TEXT DEFAULT 'Notifikasi',
  p_message TEXT DEFAULT ''
) RETURNS VOID AS $$
BEGIN
  INSERT INTO notifikasi (user_id, role_target, title, message, is_read)
  VALUES (p_user_id, p_role_target, p_title, p_message, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ============================================================
-- 2. TRIGGER: tahfidz_evaluasi → AFTER INSERT
-- Notifikasi ke wali santri saat setoran baru ditambahkan
-- ============================================================
CREATE OR REPLACE FUNCTION notify_tahfidz_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_wali_id UUID;
  v_santri_nama TEXT;
BEGIN
  -- Ambil wali_santri_id dan nama santri
  SELECT wali_santri_id, nama INTO v_wali_id, v_santri_nama
  FROM santri WHERE id = NEW.santri_id;

  IF v_wali_id IS NOT NULL THEN
    PERFORM create_notifikasi(
      v_wali_id,
      NULL,
      'Setoran Baru 📖',
      'Setoran hafalan ' || COALESCE(NEW.surah, '') || ' (' || COALESCE(NEW.ayat, '') || ') untuk ' || COALESCE(v_santri_nama, 'santri') || ' telah dicatat. Nilai: ' || COALESCE(NEW.nilai, '-')
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_tahfidz_insert ON tahfidz_evaluasi;
CREATE TRIGGER trg_notify_tahfidz_insert
  AFTER INSERT ON tahfidz_evaluasi
  FOR EACH ROW
  EXECUTE FUNCTION notify_tahfidz_insert();


-- ============================================================
-- 3. TRIGGER: tahfidz_evaluasi → AFTER UPDATE
-- Notifikasi ke wali santri saat setoran diedit
-- ============================================================
CREATE OR REPLACE FUNCTION notify_tahfidz_update()
RETURNS TRIGGER AS $$
DECLARE
  v_wali_id UUID;
  v_santri_nama TEXT;
BEGIN
  SELECT wali_santri_id, nama INTO v_wali_id, v_santri_nama
  FROM santri WHERE id = NEW.santri_id;

  IF v_wali_id IS NOT NULL THEN
    PERFORM create_notifikasi(
      v_wali_id,
      NULL,
      'Setoran Diperbarui ✏️',
      'Setoran hafalan ' || COALESCE(NEW.surah, '') || ' (' || COALESCE(NEW.ayat, '') || ') untuk ' || COALESCE(v_santri_nama, 'santri') || ' telah diperbarui. Nilai: ' || COALESCE(NEW.nilai, '-')
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_tahfidz_update ON tahfidz_evaluasi;
CREATE TRIGGER trg_notify_tahfidz_update
  AFTER UPDATE ON tahfidz_evaluasi
  FOR EACH ROW
  EXECUTE FUNCTION notify_tahfidz_update();


-- ============================================================
-- 4. TRIGGER: tahfidz_evaluasi → AFTER DELETE
-- Notifikasi ke wali santri saat setoran dihapus
-- ============================================================
CREATE OR REPLACE FUNCTION notify_tahfidz_delete()
RETURNS TRIGGER AS $$
DECLARE
  v_wali_id UUID;
  v_santri_nama TEXT;
BEGIN
  SELECT wali_santri_id, nama INTO v_wali_id, v_santri_nama
  FROM santri WHERE id = OLD.santri_id;

  IF v_wali_id IS NOT NULL THEN
    PERFORM create_notifikasi(
      v_wali_id,
      NULL,
      'Setoran Dihapus 🗑️',
      'Setoran hafalan ' || COALESCE(OLD.surah, '') || ' (' || COALESCE(OLD.ayat, '') || ') untuk ' || COALESCE(v_santri_nama, 'santri') || ' telah dihapus.'
    );
  END IF;

  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_tahfidz_delete ON tahfidz_evaluasi;
CREATE TRIGGER trg_notify_tahfidz_delete
  AFTER DELETE ON tahfidz_evaluasi
  FOR EACH ROW
  EXECUTE FUNCTION notify_tahfidz_delete();


-- ============================================================
-- 5. TRIGGER: perizinan → AFTER INSERT
-- Notifikasi ke admin saat wali santri mengajukan izin baru
-- ============================================================
CREATE OR REPLACE FUNCTION notify_perizinan_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_santri_nama TEXT;
BEGIN
  SELECT nama INTO v_santri_nama
  FROM santri WHERE id = NEW.santri_id;

  -- Kirim notifikasi ke semua admin (super_admin & wali_kelas)
  PERFORM create_notifikasi(
    NULL,
    'admin',
    'Pengajuan Izin Baru 📝',
    'Pengajuan izin untuk ' || COALESCE(v_santri_nama, 'santri') || '. Alasan: ' || COALESCE(NEW.alasan, '-') || '. Mulai: ' || COALESCE(NEW.tanggal_mulai::text, '-')
  );

  PERFORM create_notifikasi(
    NULL,
    'wali_kelas',
    'Pengajuan Izin Baru 📝',
    'Pengajuan izin untuk ' || COALESCE(v_santri_nama, 'santri') || '. Alasan: ' || COALESCE(NEW.alasan, '-') || '. Mulai: ' || COALESCE(NEW.tanggal_mulai::text, '-')
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_perizinan_insert ON perizinan;
CREATE TRIGGER trg_notify_perizinan_insert
  AFTER INSERT ON perizinan
  FOR EACH ROW
  EXECUTE FUNCTION notify_perizinan_insert();


-- ============================================================
-- 6. TRIGGER: perizinan → AFTER UPDATE (status berubah)
-- Notifikasi ke wali santri saat izin disetujui/ditolak
-- ============================================================
CREATE OR REPLACE FUNCTION notify_perizinan_status()
RETURNS TRIGGER AS $$
DECLARE
  v_wali_id UUID;
  v_santri_nama TEXT;
  v_title TEXT;
  v_message TEXT;
BEGIN
  -- Hanya kirim notifikasi jika status berubah
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    SELECT wali_santri_id, nama INTO v_wali_id, v_santri_nama
    FROM santri WHERE id = NEW.santri_id;

    IF NEW.status = 'Disetujui' THEN
      v_title := 'Perizinan Disetujui ✅';
      v_message := 'Izin untuk ' || COALESCE(v_santri_nama, 'santri') || ' telah disetujui. Periode: ' || COALESCE(NEW.tanggal_mulai::text, '') || ' s/d ' || COALESCE(NEW.tanggal_selesai::text, '');
    ELSIF NEW.status = 'Ditolak' THEN
      v_title := 'Perizinan Ditolak ❌';
      v_message := 'Izin untuk ' || COALESCE(v_santri_nama, 'santri') || ' ditolak. Alasan: ' || COALESCE(NEW.alasan_tolak, '-');
    ELSIF NEW.status = 'Selesai' THEN
      v_title := 'Perizinan Selesai 🏠';
      v_message := 'Masa izin untuk ' || COALESCE(v_santri_nama, 'santri') || ' telah selesai.';
    ELSE
      -- Status lain, tidak kirim notifikasi
      RETURN NEW;
    END IF;

    IF v_wali_id IS NOT NULL THEN
      PERFORM create_notifikasi(v_wali_id, NULL, v_title, v_message);
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_perizinan_status ON perizinan;
CREATE TRIGGER trg_notify_perizinan_status
  AFTER UPDATE ON perizinan
  FOR EACH ROW
  EXECUTE FUNCTION notify_perizinan_status();


-- ============================================================
-- 7. TRIGGER: transaksi_keuangan → AFTER INSERT
-- Notifikasi ke wali santri saat ada transaksi baru
-- ============================================================
CREATE OR REPLACE FUNCTION notify_transaksi_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_wali_id UUID;
  v_santri_nama TEXT;
  v_jenis TEXT;
  v_nominal TEXT;
BEGIN
  SELECT wali_santri_id, nama INTO v_wali_id, v_santri_nama
  FROM santri WHERE id = NEW.santri_id;

  v_jenis := COALESCE(NEW.jenis, 'Transaksi');
  v_nominal := COALESCE(NEW.nominal::text, '0');

  IF v_wali_id IS NOT NULL THEN
    PERFORM create_notifikasi(
      v_wali_id,
      NULL,
      'Transaksi Keuangan 💰',
      v_jenis || ' sebesar Rp ' || v_nominal || ' untuk ' || COALESCE(v_santri_nama, 'santri') || '. Keterangan: ' || COALESCE(NEW.keterangan, '-')
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_transaksi_insert ON transaksi_keuangan;
CREATE TRIGGER trg_notify_transaksi_insert
  AFTER INSERT ON transaksi_keuangan
  FOR EACH ROW
  EXECUTE FUNCTION notify_transaksi_insert();


-- ============================================================
-- 8. TRIGGER: kesehatan_santri → AFTER INSERT
-- Notifikasi ke wali santri saat catatan kesehatan baru
-- ============================================================
CREATE OR REPLACE FUNCTION notify_kesehatan_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_wali_id UUID;
  v_santri_nama TEXT;
BEGIN
  SELECT wali_santri_id, nama INTO v_wali_id, v_santri_nama
  FROM santri WHERE id = NEW.santri_id;

  IF v_wali_id IS NOT NULL THEN
    PERFORM create_notifikasi(
      v_wali_id,
      NULL,
      'Catatan Kesehatan Baru 🏥',
      'Catatan kesehatan untuk ' || COALESCE(v_santri_nama, 'santri') || '. Keluhan: ' || COALESCE(NEW.keluhan, '-') || '. Status: ' || COALESCE(NEW.status, '-')
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_kesehatan_insert ON kesehatan_santri;
CREATE TRIGGER trg_notify_kesehatan_insert
  AFTER INSERT ON kesehatan_santri
  FOR EACH ROW
  EXECUTE FUNCTION notify_kesehatan_insert();


-- ============================================================
-- 9. TRIGGER: kalender_kegiatan → AFTER INSERT
-- Notifikasi ke SEMUA role saat kegiatan baru ditambahkan
-- ============================================================
CREATE OR REPLACE FUNCTION notify_kalender_insert()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM create_notifikasi(
    NULL,
    'semua',
    'Kegiatan Baru 📅',
    'Kegiatan baru: ' || COALESCE(NEW.judul, 'Kegiatan') || ' pada tanggal ' || COALESCE(NEW.tanggal::text, '-') || '.'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_kalender_insert ON kalender_kegiatan;
CREATE TRIGGER trg_notify_kalender_insert
  AFTER INSERT ON kalender_kegiatan
  FOR EACH ROW
  EXECUTE FUNCTION notify_kalender_insert();


-- ============================================================
-- 10. TRIGGER: tagihan_spp → AFTER INSERT
-- Notifikasi ke wali santri saat tagihan SPP baru dibuat
-- ============================================================
CREATE OR REPLACE FUNCTION notify_tagihan_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_wali_id UUID;
  v_santri_nama TEXT;
BEGIN
  SELECT wali_santri_id, nama INTO v_wali_id, v_santri_nama
  FROM santri WHERE id = NEW.santri_id;

  IF v_wali_id IS NOT NULL THEN
    PERFORM create_notifikasi(
      v_wali_id,
      NULL,
      'Tagihan SPP Baru 💳',
      'Tagihan SPP bulan ' || COALESCE(NEW.bulan, '-') || ' sebesar Rp ' || COALESCE(NEW.nominal::text, '0') || ' untuk ' || COALESCE(v_santri_nama, 'santri') || ' telah dibuat.'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_tagihan_insert ON tagihan_spp;
CREATE TRIGGER trg_notify_tagihan_insert
  AFTER INSERT ON tagihan_spp
  FOR EACH ROW
  EXECUTE FUNCTION notify_tagihan_insert();


-- ============================================================
-- SELESAI! Semua trigger telah dibuat.
-- ============================================================
-- Total: 1 helper function + 9 trigger functions + 9 triggers
-- 
-- Ringkasan:
-- 1. tahfidz_evaluasi INSERT  → Notifikasi ke wali santri
-- 2. tahfidz_evaluasi UPDATE  → Notifikasi ke wali santri
-- 3. tahfidz_evaluasi DELETE  → Notifikasi ke wali santri
-- 4. perizinan INSERT         → Notifikasi ke admin & wali kelas
-- 5. perizinan UPDATE (status)→ Notifikasi ke wali santri
-- 6. transaksi_keuangan INSERT→ Notifikasi ke wali santri
-- 7. kesehatan_santri INSERT  → Notifikasi ke wali santri
-- 8. kalender_kegiatan INSERT → Notifikasi ke semua
-- 9. tagihan_spp INSERT       → Notifikasi ke wali santri
-- ============================================================
