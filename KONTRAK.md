# KONTRAK API & STATUS RUMAH KARSA

> Berkas ini jadi acuan tunggal. Perubahan nama tabel, kolom, status, atau bentuk API WAJIB di-update di sini dulu sebelum dikode, dan diumumkan di grup.

## 1. Daftar Endpoint API
| Metode | Alamat | Pemilik | Deskripsi | Isi Permintaan | Isi Jawaban |
| --- | --- | --- | --- | --- | --- |
| POST | /api/daftar | Friska | Daftar pengguna baru (otomatis peran pelanggan) | `{nama, email, kata_sandi}` | 201 `{success, data:{token, pengguna}}`. Gagal: 400 input salah, 409 email sudah ada |
| POST | /api/masuk | Friska | Login pengguna | `{email, kata_sandi}` | 200 `{success, data:{token, pengguna}}`. Gagal: 400 kosong, 401 email/sandi salah |
| POST | /api/keluar | Friska | Keluar (frontend hapus token) | - | 200 `{success, message}` |
| GET | /api/properti | Bunga | Daftar properti | | |
| POST | /api/transaksi | Sri | Buat transaksi | | |
| POST | /api/pembayaran | Mei | Simpan pembayaran | | |

## 2. Nilai Status Properti (diisi: Bunga)
- `tersedia`
- `dipesan`
- `terjual`

## 3. Nilai Status Transaksi (diisi: Sri)
- `menunggu_pembayaran`
- `menunggu_dp`
- `dp_dibayar`
- `menunggu_pelunasan`
- `menunggu_kpr`
- `kpr_disetujui`
- `kpr_ditolak`
- `lunas`
- `dibatalkan`

## 4. Nilai Status Pembayaran (diisi: Mei)
- `tertunda`
- `menunggu_verifikasi`
- `berhasil`
- `gagal`
- `kedaluwarsa`

## 5. Perpindahan Status (diisi: Sri)
| Pemicu | Status Transaksi Baru | Status Properti Baru |
| --- | --- | --- |
| | | |

## 6. Daftar Periksa Serah-Terima
- [ ] Friska: repo, kerangka, rute kosong di main
- [ ] Mei: skema 12 tabel dan data induk di main
- [ ] Sri: API transaksi dan perbaruiStatusTransaksi() di main
- [ ] Friska: middleware peran di main
- [ ] Bunga: API dan halaman properti di main
- [ ] Tiar: API dan formulir kunjungan di main
- [ ] Sri: halaman pemesanan dan status KPR di main
- [ ] Mei: halaman pembayaran dan verifikasi di main

## 7. Autentikasi (diisi: Friska)

- Token dikirim lewat header `Authorization: Bearer <token>`.
- Isi token: `sub` (id_pengguna) dan `peran` (admin / agen / pelanggan).
- Contoh daftar berhasil (201):
  `{"success":true,"data":{"token":"...","pengguna":{"id_pengguna":5,"nama":"Budi","email":"budi@mail.com","peran":"pelanggan"}}}`
- Middleware di `server/src/middleware/otentikasi.js`:
  - `wajibMasuk`: 401 jika token hilang atau salah. Mengisi `req.pengguna = { id_pengguna, peran }`.
  - `wajibPeran("admin")`: 403 jika peran tidak cocok. Dipasang setelah `wajibMasuk`.
- Variabel environment tambahan: `JWT_SECRET`, `JWT_EXPIRES_IN` (opsional, default 1d).