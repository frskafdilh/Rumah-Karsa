CREATE TABLE peran (
    id_peran SERIAL PRIMARY KEY,
    nama_peran VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE pengguna (
    id_pengguna SERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    kata_sandi_hash VARCHAR(255) NOT NULL,
    id_peran INT NOT NULL,
    dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_peran) REFERENCES peran(id_peran)
);

CREATE TABLE tipe_properti (
    id_tipe_properti SERIAL PRIMARY KEY,
    nama_tipe VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE lokasi (
    id_lokasi SERIAL PRIMARY KEY,
    kota VARCHAR(100) NOT NULL,
    provinsi VARCHAR(100) NOT NULL
);

CREATE TABLE agen (
    id_agen SERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    telepon VARCHAR(30) NOT NULL
);

CREATE TABLE bank (
    id_bank SERIAL PRIMARY KEY,
    nama_bank VARCHAR(100) NOT NULL UNIQUE,
    status_aktif BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE properti (
    id_properti SERIAL PRIMARY KEY,
    nama VARCHAR(150) NOT NULL,
    tipe_detail VARCHAR(100),
    id_tipe_properti INT NOT NULL,
    id_lokasi INT NOT NULL,
    id_agen INT,
    alamat VARCHAR(200),
    harga_jual NUMERIC(15,2),
    harga_sewa NUMERIC(15,2),
    dijual BOOLEAN DEFAULT FALSE,
    disewakan BOOLEAN DEFAULT FALSE,
    luas_tanah INT,
    luas_bangunan INT,
    kamar_tidur INT,
    kamar_mandi INT,
    deskripsi TEXT,
    fasilitas TEXT,
    status_ketersediaan VARCHAR(20) NOT NULL DEFAULT 'tersedia' 
        CHECK (status_ketersediaan IN ('tersedia', 'dipesan', 'terjual')),
    aktif BOOLEAN NOT NULL DEFAULT TRUE,
        FOREIGN KEY (id_tipe_properti) REFERENCES tipe_properti(id_tipe_properti),
        FOREIGN KEY (id_lokasi) REFERENCES lokasi(id_lokasi),
        FOREIGN KEY (id_agen) REFERENCES agen(id_agen)
);

CREATE TABLE foto_properti (
    id_foto_properti SERIAL PRIMARY KEY,
    id_properti INT NOT NULL,
    tautan VARCHAR(255) NOT NULL,
    FOREIGN KEY (id_properti) REFERENCES properti(id_properti) ON DELETE CASCADE
);

CREATE TABLE kunjungan (
    id_kunjungan SERIAL PRIMARY KEY,
    id_pengguna INT NOT NULL,
    id_properti INT NOT NULL,
    tanggal_kunjungan DATE NOT NULL,
    waktu_kunjungan TIME NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'tertunda' 
        CHECK (status IN ('tertunda', 'dikonfirmasi', 'selesai', 'dibatalkan')),
    pesan TEXT,
    dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna),
        FOREIGN KEY (id_properti) REFERENCES properti(id_properti)
);

CREATE TABLE transaksi (
    id_transaksi SERIAL PRIMARY KEY,
    kode VARCHAR(20) NOT NULL UNIQUE,
    id_pengguna INT NOT NULL,
    id_properti INT NOT NULL,
    id_kunjungan INT,
    tanggal_transaksi TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_nilai NUMERIC(15,2) NOT NULL,
    jenis_pelunasan VARCHAR(10) NOT NULL CHECK (jenis_pelunasan IN ('tunai', 'kpr')),
    skema_pembayaran VARCHAR(20) CHECK (skema_pembayaran IN ('penuh', 'bertahap')),
    dp_persen NUMERIC(5,2),
    id_bank INT,
    status VARCHAR(30) NOT NULL DEFAULT 'menunggu_pembayaran' 
        CHECK (status IN ('menunggu_pembayaran', 'menunggu_dp', 'dp_dibayar', 
                        'menunggu_pelunasan', 'menunggu_kpr', 'kpr_disetujui', 
                        'kpr_ditolak', 'lunas', 'dibatalkan')),
    status_kpr VARCHAR(20) CHECK (status_kpr IN ('diajukan', 'disetujui', 'ditolak')),
    tanggal_pengajuan_kpr TIMESTAMP,
    tanggal_keputusan_kpr TIMESTAMP,
    diperbarui_kpr_oleh INT,
    catatan_kpr VARCHAR(255),
        FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna),
        FOREIGN KEY (id_properti) REFERENCES properti(id_properti),
        FOREIGN KEY (id_kunjungan) REFERENCES kunjungan(id_kunjungan),
        FOREIGN KEY (id_bank) REFERENCES bank(id_bank),
        FOREIGN KEY (diperbarui_kpr_oleh) REFERENCES pengguna(id_pengguna)
);

CREATE TABLE detail_transaksi (
    id_detail_transaksi SERIAL PRIMARY KEY,
    id_transaksi INT NOT NULL,
    komponen VARCHAR(20) NOT NULL CHECK (komponen IN ('HARGA_PROPERTI', 'BIAYA_ADMIN', 'DISKON')),
    keterangan VARCHAR(255),
    nominal NUMERIC(15,2) NOT NULL,
        FOREIGN KEY (id_transaksi) REFERENCES transaksi(id_transaksi) ON DELETE CASCADE
);

CREATE TABLE pembayaran (
    id_pembayaran SERIAL PRIMARY KEY,
    id_transaksi INT NOT NULL,
    jenis VARCHAR(20) NOT NULL CHECK (jenis IN ('PEMBAYARAN_PENUH', 'DP', 'PELUNASAN', 'PENCAIRAN_KPR')),
    metode VARCHAR(20) NOT NULL CHECK (metode IN ('transfer_bank', 'tunai')),
    nominal NUMERIC(15,2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'tertunda' 
        CHECK (status IN ('tertunda', 'menunggu_verifikasi', 'berhasil', 'gagal', 'kedaluwarsa')),
    tanggal_bayar TIMESTAMP,
    batas_bayar TIMESTAMP NOT NULL,
    bukti_tautan VARCHAR(255),
    no_kuitansi VARCHAR(50),
    diverifikasi_oleh INT,
    diverifikasi_pada TIMESTAMP,
    dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (id_transaksi) REFERENCES transaksi(id_transaksi),
            FOREIGN KEY (diverifikasi_oleh) REFERENCES pengguna(id_pengguna)
);

INSERT INTO peran (nama_peran) VALUES 
('admin'), 
('agen'), 
('pelanggan');

INSERT INTO tipe_properti (nama_tipe) VALUES 
('Rumah'), 
('Apartemen');

INSERT INTO lokasi (kota, provinsi) VALUES 
('Medan', 'Sumatera Utara'),
('Jakarta Selatan', 'DKI Jakarta'),
('Jakarta Pusat', 'DKI Jakarta'),
('Tangerang Selatan', 'Banten'),
('Ubud', 'Bali'),
('Sleman', 'DI Yogyakarta'),
('Bandung', 'Jawa Barat');

INSERT INTO agen (nama, telepon) VALUES 
('Andi Pratama', '081211112222'),
('Sari Wulandari', '081322223333'),
('Rizky Hidayat', '082133334444'),
('Dewi Anggraini', '085244445555');

INSERT INTO bank (nama_bank) VALUES 
('Bank Central Asia (BCA)');

INSERT INTO pengguna (nama, email, kata_sandi_hash, id_peran) VALUES 
('Admin Rumah Karsa', 'admin@rumahkarsa.com', 'hash_bcrypt_dummy_admin', 1),
('Agen Andi', 'andi@rumahkarsa.com', 'hash_bcrypt_dummy_agen', 2),
('Budi Pelanggan', 'budi@gmail.com', 'hash_bcrypt_dummy_pelanggan', 3),
('Siti Pelanggan', 'siti@gmail.com', 'hash_bcrypt_dummy_pelanggan', 3);

INSERT INTO properti 
(nama, tipe_detail, id_tipe_properti, id_lokasi, id_agen, alamat, harga_jual, harga_sewa, dijual, disewakan, luas_tanah, luas_bangunan, kamar_tidur, kamar_mandi, deskripsi, fasilitas) 
VALUES
('Medan Residence', 'Apartemen', 2, 1, 1, 'Medan, Sumatera Utara', 1250000000, 45000000, TRUE, TRUE, NULL, 72, 2, 1, 'Unit apartemen nyaman dengan pemandangan kota.', 'Kolam Renang,Keamanan 24 Jam'),
('The Horizon Residences', 'Apartemen Mewah', 2, 2, 2, 'Mega Kuningan, Jakarta Selatan', 9200000000, NULL, TRUE, FALSE, NULL, 165, 3, 2, 'Apartemen mewah dengan city view memukau.', 'Infinity Pool,Sky Lounge'),
('The Skyline Loft Residence', 'Apartemen (Penthouse / Loft)', 2, 3, 3, 'Sudirman, Jakarta Pusat', 15500000000, NULL, TRUE, FALSE, NULL, 250, 2, 3, 'Apartemen eksklusif konsep loft.', 'Infinity Pool,Sky Garden'),
('The Skyline Premium Residence', 'Apartemen Premium', 2, 2, 4, 'SCBD, Jakarta Selatan', 6500000000, 180000000, TRUE, TRUE, NULL, 145, 3, 2, 'Apartemen mewah dengan city view spektakuler.', 'Infinity Pool,Rooftop Garden'),
('Cluster Atria Modern', 'Rumah Cluster (2 Lantai)', 1, 4, 1, 'Serpong, Tangerang Selatan', 1850000000, NULL, TRUE, FALSE, 90, 120, 3, 2, 'Hunian cluster modern minimalis.', 'One Gate System,Taman Belakang'),
('The Prestige Cluster Home', 'Rumah Cluster (2 Lantai)', 1, 4, 2, 'Bintaro, Tangerang Selatan', 8500000000, NULL, TRUE, FALSE, 200, 250, 4, 4, 'Hunian cluster eksklusif.', 'Double Height Ceiling,Dapur Modular'),
('BHG Minimalist Residence', 'Rumah Minimalis (2 Lantai)', 1, 2, 3, 'Kemang, Jakarta Selatan', NULL, 120000000, FALSE, TRUE, 75, 110, 2, 2, 'Hunian minimalis 2 lantai bergaya industrial.', 'Taman Dalam,Balkon Lantai 2'),
('The Paddy View Villa', 'Rumah / Villa (2 Lantai)', 1, 5, 4, 'Ubud, Bali', 4800000000, 250000000, TRUE, TRUE, 300, 160, 2, 2, 'Hunian berkonsep tropical resort.', 'Kolam Ikan Koi,Taman Stepping Stone'),
('The Oak Home', 'Rumah Modern Sederhana', 1, 4, 1, 'BSD City, Tangerang Selatan', 3250000000, NULL, TRUE, FALSE, 120, 100, 3, 2, 'Rumah modern minimalis open-plan.', 'Carport,Taman,Lemari Built-in'),
('The Tropical Haven', 'Rumah Modern Tropis (1 Lantai)', 1, 6, 2, 'Sleman, Yogyakarta', 2850000000, NULL, TRUE, FALSE, 150, 120, 3, 2, 'Rumah bungalow modern tropis.', 'Taman Tropis,Dapur Open Plan'),
('The Nordic House', 'Rumah Scandinavian (2 Lantai)', 1, 4, 3, 'BSD City, Tangerang Selatan', 5200000000, NULL, TRUE, FALSE, 160, 180, 3, 3, 'Hunian 2 lantai bergaya Scandinavian.', 'Balkon Lantai 2,Kitchen Island Luas'),
('Griya Asri Type 45', 'Rumah Tipe 45 (1 Lantai)', 1, 7, 4, 'Bandung, Jawa Barat', 850000000, 65000000, TRUE, TRUE, 72, 45, 2, 1, 'Rumah satu lantai minimalis modern.', 'Carport & Taman,Kitchen Set');