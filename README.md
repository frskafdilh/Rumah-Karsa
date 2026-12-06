# Rumah Karsa

Situs web properti sekaligus fasilitator transaksi jual-beli rumah. Rumah Karsa mencatat transaksi dan pembayaran, tetapi **bukan** bank atau payment gateway.

Tiga jalur pembelian:

- **Tunai penuh**: pembeli membayar seluruh nilai sekaligus, tanpa DP terpisah.
- **Tunai bertahap**: pembeli membayar DP, lalu melunasi sisanya sesuai kesepakatan dengan penjual.
- **KPR**: pembeli membayar DP, mengajukan pembiayaan ke bank, dan jika disetujui bank mencairkan dana ke penjual.

## Teknologi

| Lapisan | Teknologi |
|---|---|
| Frontend | Vite + React |
| Backend | Node.js + Express |
| Database & penyimpanan file | Supabase (PostgreSQL) |
| Pengujian API | Postman |

Alur: `React → Express API → Supabase`

## Tim dan Pembagian Tugas

| Anggota | Pekerjaan |
|---|---|
| Friska Fadilah Simatupang | Login/daftar, peran (admin, agen, pelanggan), proteksi rute, kerangka panel admin |
| Bunga Lestari | Katalog, detail dan foto properti, pencarian/filter, status properti, API properti |
| Baktiar Lammartua Purba | Formulir kunjungan dan pengelolaan status kunjungan |
| Sri Rezeki Marito Manalu | Halaman pemesanan, kalkulator, pilihan jenis pembelian, transaksi tunai/KPR, status KPR |
| Meisrik Wahyuni | Pembayaran, unggah bukti, verifikasi admin, kuitansi, tampilan responsif, data induk awal |

Pekerjaan lintas modul dikerjakan bersama: integrasi API, data awal, pengujian ujung-ke-ujung, dan persiapan presentasi.

## Menjalankan Proyek

```bash
git clone https://github.com/frskafdilh/Rumah-Karsa.git
cd Rumah-Karsa

# Backend
cd server
npm install
cp .env.example .env
npm run dev

# Frontend (terminal baru)
cd client
npm install
cp .env.example .env
npm run dev
```
