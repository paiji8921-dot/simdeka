-- Jalankan sekali di database yang sudah berjalan (tabel baru untuk usulan tautan pembaruan)

CREATE TABLE IF NOT EXISTS update_inbox (
  id         TEXT PRIMARY KEY,
  p          TEXT NOT NULL,
  rec        TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_update_inbox_created ON update_inbox(created_at);
