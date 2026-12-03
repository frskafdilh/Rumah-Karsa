# Rumah Karsa

Situs web properti dengan sistem transaksi tunai penuh, tunai bertahap, dan KPR.

## Tim
| Anggota | Modul |
| --- | --- |
| Friska | Autentikasi, peran, proteksi rute, kerangka admin |
| Bunga | Katalog, status properti, API properti |
| Tiar | Formulir kunjungan, kontak |
| Sri | Halaman pemesanan, transaksi tunai/KPR |
| Mei | Skema, pembayaran, verifikasi, kuitansi |

## Cara Menjalankan
1. `git clone <url-repo>`
2. `cd rumah-karsa/frontend`
3. `npm install`
4. Copy `.env.example` jadi `.env` di root, isi datanya
5. `npm run dev`

## Aturan Git
- Kerja di branch pribadi, push lewat Pull Request
- Dilarang push langsung ke main
- Lihat `KONTRAK.md` buat bentuk API dan status