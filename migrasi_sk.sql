-- =====================================================================
-- SILIMA - Migrasi Opsional Supabase untuk Modul Pembuatan SK (Admin)
-- Jalankan di Supabase SQL Editor HANYA jika muncul error foreign key
-- atau check constraint saat menyimpan / mengatur nomor urut SK.
-- =====================================================================

-- 1. Daftarkan kode arsip 11 jenis SK ke tabel silima_jenis_surat
--    (jika tabel silima_jenis_surat memiliki kolom wajib lain seperti "nama",
--     tambahkan kolom tersebut pada INSERT di bawah sesuai skema Anda).
INSERT INTO silima_jenis_surat (kode, kode_arsip) VALUES
  ('sk_pembagian_tugas', '400.3.5.8'),
  ('sk_non_asn',         '800.1.2.5'),
  ('sk_kalab_ipa',       '400.3.5.8'),
  ('sk_kalab_pai',       '400.3.5.8'),
  ('sk_perpus',          '400.3.5.8'),
  ('sk_waka_kur',        '400.3.5.8'),
  ('sk_waka_sarpras',    '400.3.5.8'),
  ('sk_waka_kesiswaan',  '400.3.5.8'),
  ('sk_pembina_ekskul',  '400.3.5.6'),
  ('sk_tata_usaha',      '800.1.11.1'),
  ('sk_bujang',          '800.1.11.1')
ON CONFLICT (kode) DO NOTHING;

-- 2. Jika silima_surat_log atau silima_nomor_urut memiliki CHECK constraint
--    pada kolom "jenis", hapus constraint tersebut agar jenis SK dapat disimpan:
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT conname, conrelid::regclass AS tbl
    FROM pg_constraint
    WHERE contype = 'c'
      AND conrelid IN ('silima_surat_log'::regclass, 'silima_nomor_urut'::regclass)
      AND pg_get_constraintdef(oid) ILIKE '%jenis%'
  LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
  END LOOP;
END $$;
