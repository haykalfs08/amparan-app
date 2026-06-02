-- Buat tabel transactions di database Supabase (PostgreSQL)

CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    date TIMESTAMP WITH TIME ZONE NOT NULL,
    type VARCHAR(10) NOT NULL,
    category VARCHAR(50) NOT NULL,
    amount BIGINT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Mengizinkan semua akses (Read, Insert, Update, Delete)
-- PERINGATAN: Di tahap produksi/asli, pastikan membuat RLS Policy yang dikunci dengan Auth (Login Admin).
-- Untuk tujuan migrasi awal Vercel, kita bisa matikan (atau allow all) RLS ini.
ALTER TABLE transactions DISABLE ROW LEVEL SECURITY;
