-- ============================================
-- Tabel Absensi Santri - SantriQ
-- ============================================

-- Tabel absensi
CREATE TABLE IF NOT EXISTS absensi (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  santri_id UUID NOT NULL REFERENCES santri(id) ON DELETE CASCADE,
  tanggal DATE NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('Hadir', 'Sakit', 'Izin', 'Alpha')),
  keterangan TEXT,
  dicatat_oleh UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(santri_id, tanggal)
);

-- Index untuk performa query
CREATE INDEX IF NOT EXISTS idx_absensi_santri_id ON absensi(santri_id);
CREATE INDEX IF NOT EXISTS idx_absensi_tanggal ON absensi(tanggal);

-- Row Level Security
ALTER TABLE absensi ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all for authenticated" ON absensi FOR ALL TO authenticated USING (true) WITH CHECK (true);
