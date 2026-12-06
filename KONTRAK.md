# KONTRAK API & STATUS RUMAH KARSA

> Berkas ini jadi acuan tunggal. Perubahan nama tabel, kolom, status, atau bentuk API WAJIB di-update di sini dulu sebelum dikode, dan diumumkan di grup.

## 1. Daftar Endpoint API

| Metode | Alamat | Pemilik | Deskripsi | Isi Permintaan | Isi Jawaban |
| --- | --- | --- | --- | --- | --- |
| POST | /api/daftar | Friska | Daftar pengguna baru (otomatis peran pelanggan) | `{nama, email, kata_sandi}` | 201 `{success, data:{token, pengguna}}`. Gagal: 400 input salah, 409 email sudah ada |
| POST | /api/masuk | Friska | Login pengguna | `{email, kata_sandi}` | 200 `{success, data:{token, pengguna}}`. Gagal: 400 kosong, 401 email/sandi salah |
| POST | /api/keluar | Friska | Keluar (frontend hapus token) | - | 200 `{success, message}` |
| GET | /api/properti | Bunga | Daftar seluruh properti | - | 200 `{success, message, data: [...]}` |
| GET | /api/properti/:id | Bunga | Detail satu properti berdasarkan ID | Parameter URL: `id` | 200 `{success, message, data: {...}}`. Gagal: 404 properti tidak ditemukan |
| GET | /api/properti/:id/foto | Bunga | Daftar foto berdasarkan ID properti | Parameter URL: `id` | 200 `{success, message, data: [...]}` |
| POST | /api/properti/:id/foto | Bunga | Upload atau mengganti foto utama properti ke Supabase Storage | Header `Authorization: Bearer <token>`, `multipart/form-data` dengan field `foto` (satu file JPG/JPEG, maksimal 5 MB) | 201 `{success, message, data: {id_foto_properti, id_properti, tautan}}`. Gagal: 400 input/file tidak valid, 401 belum login, 403 bukan admin, 404 properti tidak ditemukan, 500 kesalahan server |
| POST | /api/transaksi | Sri | Buat transaksi (tunai penuh, tunai bertahap, atau KPR) | `id_properti`, `jenis_pelunasan`, `skema_pembayaran`, `dp_persen`, `id_bank` (detail di 1.1) | 201 + data transaksi (detail di 1.1) |
| PATCH | /api/transaksi/:id/status | Sri | Ubah status transaksi sesuai aturan Bagian 5; status properti ikut berubah | `status_baru`, `catatan` (opsional) (detail di 1.2) | 200 + data transaksi terbaru (detail di 1.2) |
| GET | /api/transaksi | Sri | Daftar transaksi untuk halaman admin, bisa difilter | Query opsional: `status`, `jenis_pelunasan` (detail di 1.3) | 200 `{success, message, data: [...]}` (detail di 1.3) |
| POST | /api/pembayaran | Mei | Simpan pembayaran | | |
| GET | /api/bank | Bunga | Daftar bank aktif untuk pilihan pembayaran KPR | - | 200 `{success, message, data: [{id_bank, nama_bank}]}`. Gagal: 500 kesalahan server |

### 1.1 POST /api/transaksi (Sri)

**Fungsi:** membuat transaksi pembelian untuk satu properti. Mendukung tiga jalur: tunai penuh, tunai bertahap, dan KPR.

**Autentikasi:** wajib login (peran apa pun boleh), memakai `wajibMasuk` (lihat Bagian 7).
- Header: `Authorization: Bearer <token>`. Token didapat dari `/api/masuk` atau `/api/daftar`.
- `id_pengguna` selalu diambil dari token, **bukan dari body**.

**Request body (JSON):**

| Field | Tipe | Wajib | Keterangan |
| --- | --- | --- | --- |
| `id_properti` | integer | Ya | Properti harus `aktif = true`, `dijual = true`, berstatus `tersedia`, dan belum punya transaksi aktif (status selain `dibatalkan`). |
| `jenis_pelunasan` | string | Ya | `tunai` atau `kpr`. |
| `skema_pembayaran` | string | Jika tunai | `penuh` atau `bertahap`. Dikosongkan untuk KPR. |
| `dp_persen` | number | Jika bertahap atau KPR | Angka 1 sampai 90. **Tidak boleh dikirim** untuk tunai penuh. |
| `id_bank` | integer | Jika KPR | Bank harus berstatus aktif. |

Harga (`total_nilai`) **tidak dikirim frontend**. Backend mengambilnya dari `harga_jual` properti.

**Contoh request per jalur:**

```json
{ "id_properti": 1, "jenis_pelunasan": "tunai", "skema_pembayaran": "penuh" }
```
```json
{ "id_properti": 1, "jenis_pelunasan": "tunai", "skema_pembayaran": "bertahap", "dp_persen": 20 }
```
```json
{ "id_properti": 1, "jenis_pelunasan": "kpr", "id_bank": 1, "dp_persen": 20 }
```

**Status awal transaksi:**

| Jalur | Status awal |
| --- | --- |
| Tunai penuh | `menunggu_pembayaran` |
| Tunai bertahap | `menunggu_dp` |
| KPR | `menunggu_dp` |

**Response sukses (201 Created)**, contoh KPR:

```json
{
  "success": true,
  "message": "Transaksi berhasil dibuat",
  "data": {
    "id_transaksi": 7,
    "kode": "TRX-1796361472841",
    "id_pengguna": 3,
    "id_properti": 1,
    "id_kunjungan": null,
    "tanggal_transaksi": "2026-12-03T22:17:55.046Z",
    "total_nilai": "1250000000.00",
    "jenis_pelunasan": "kpr",
    "skema_pembayaran": null,
    "dp_persen": "20.00",
    "id_bank": 1,
    "status": "menunggu_dp",
    "status_kpr": null,
    "tanggal_pengajuan_kpr": null,
    "tanggal_keputusan_kpr": null,
    "diperbarui_kpr_oleh": null,
    "catatan_kpr": null
  }
}
```

Catatan: kolom bertipe `numeric` (`total_nilai`, `dp_persen`) dikirim sebagai **string**. Frontend perlu mengubahnya dengan `Number(...)` sebelum menghitung.

**Response gagal:**

| Status | Kondisi | Pesan |
| --- | --- | --- |
| 400 | `id_properti` kosong | `id_properti wajib diisi` |
| 400 | `jenis_pelunasan` selain tunai/kpr | `jenis_pelunasan harus 'tunai' atau 'kpr'` |
| 400 | Tunai tanpa skema yang valid | `skema_pembayaran harus 'penuh' atau 'bertahap' untuk tunai` |
| 400 | Tunai penuh membawa `dp_persen` | `Tunai penuh tidak memakai DP` |
| 400 | Bertahap/KPR tanpa `dp_persen` 1-90 | `dp_persen wajib diisi dengan angka 1-90` |
| 400 | KPR tanpa `id_bank` | `id_bank wajib untuk KPR` |
| 401 | Header Authorization kosong atau bukan Bearer | `Token tidak ada` |
| 401 | Token salah atau kedaluwarsa | `Token tidak valid atau kedaluwarsa` |
| 404 | Properti tidak ada, atau `aktif = false` | `Properti tidak ditemukan` |
| 404 | Bank tidak ada atau tidak aktif | `Bank tidak ditemukan atau tidak aktif` |
| 409 | Properti `dijual = false` atau harga kosong | `Properti ini tidak dijual` |
| 409 | Status properti bukan `tersedia` | `Properti tidak tersedia` |
| 409 | Properti sudah punya transaksi aktif (status selain `dibatalkan`) | `Properti ini sudah memiliki pemesanan aktif` |
| 500 | Kesalahan server | `Terjadi kesalahan pada server` |

Format response gagal selalu: `{ "success": false, "message": "..." }`.

**Efek database:**
- `transaksi`: menambah 1 baris.
- `detail_transaksi`: menambah 1 baris (`komponen` = `HARGA_PROPERTI`, `nominal` = `total_nilai`).
- Status properti **tidak berubah** saat transaksi dibuat. Properti baru menjadi `dipesan` setelah DP terverifikasi (lihat Bagian 5). Namun pemesanan pertama langsung mengunci properti: selama transaksi itu belum `dibatalkan`, pesanan lain di properti yang sama ditolak 409.
- Kedua penyimpanan berjalan dalam satu transaksi database: jika salah satu gagal, keduanya dibatalkan.

**Hasil Postman (4 Desember):**

**Diuji ulang dengan login asli (4-5 Desember):** tunai penuh dan tunai bertahap lewat Postman dan halaman pemesanan, KPR lewat halaman pemesanan (201, `id_pengguna` diambil dari token), serta request tanpa token (401, `Token tidak ada`).

| Kasus | Status | Hasil |
| --- | --- | --- |
| Tunai penuh | 201 | Lulus |
| Tunai bertahap (DP 20%) | 201 | Lulus |
| KPR (bank 1, DP 20%) | 201 | Lulus |
| Properti tidak dijual | 409 | Lulus |
| Properti tidak ditemukan | 404 | Lulus |
| Tanpa login | 401 | Lulus |
| Body kosong | 400 | Lulus |
| Tunai penuh dengan DP | 400 | Lulus |
| Tunai bertahap tanpa DP | 400 | Lulus |
| KPR dengan bank tidak ada | 404 | Lulus |
| KPR tanpa bank | 400 | Lulus |
| Properti `aktif = false` | 404 | Lulus |
| Pesanan kedua di properti yang sudah punya transaksi aktif | 409 | Lulus |

### 1.2 PATCH /api/transaksi/:id/status (Sri)

**Fungsi:** mengubah status transaksi, hanya lewat perpindahan yang diizinkan (lihat Bagian 5). Status properti ikut berubah otomatis bila perlu. Untuk status KPR, kolom `status_kpr`, tanggal, dan petugas ikut tercatat sebagai jejak audit.

**Autentikasi:** wajib login dengan peran **admin atau agen**, memakai `wajibMasuk` lalu `wajibPeran("admin", "agen")` (lihat Bagian 7).
- Header: `Authorization: Bearer <token>`.
- Pelanggan ditolak dengan 403.
- Id pengguna dari token disimpan sebagai petugas yang mengubah status (`diperbarui_kpr_oleh` untuk status KPR).

**Parameter alamat:** `:id` = `id_transaksi`. Contoh: `PATCH /api/transaksi/7/status`.

**Request body (JSON):**

| Field | Tipe | Wajib | Keterangan |
| --- | --- | --- | --- |
| `status_baru` | string | Ya | Salah satu nilai di Bagian 3. |
| `catatan` | string | Tidak | Hanya disimpan untuk status KPR (`menunggu_kpr`, `kpr_disetujui`, `kpr_ditolak`) ke kolom `catatan_kpr`. Tanpa data sensitif. |

**Contoh request:**

```json
{ "status_baru": "dp_dibayar" }
```
```json
{ "status_baru": "kpr_disetujui", "catatan": "Disetujui bank, menunggu akad dan pencairan" }
```

**Response sukses (200 OK)**, contoh `kpr_disetujui`:

```json
{
  "success": true,
  "message": "Status transaksi berhasil diperbarui",
  "data": {
    "id_transaksi": 7,
    "kode": "TRX-1796361472841",
    "id_pengguna": 3,
    "id_properti": 1,
    "id_kunjungan": null,
    "tanggal_transaksi": "2026-12-03T22:17:55.046Z",
    "total_nilai": "1250000000.00",
    "jenis_pelunasan": "kpr",
    "skema_pembayaran": null,
    "dp_persen": "20.00",
    "id_bank": 1,
    "status": "kpr_disetujui",
    "status_kpr": "disetujui",
    "tanggal_pengajuan_kpr": "2026-12-03T23:06:35.325Z",
    "tanggal_keputusan_kpr": "2026-12-03T23:06:54.799Z",
    "diperbarui_kpr_oleh": 3,
    "catatan_kpr": "Disetujui bank, menunggu akad dan pencairan"
  }
}
```

**Response gagal:**

| Status | Kondisi | Pesan |
| --- | --- | --- |
| 400 | `:id` bukan angka bulat positif | `ID transaksi tidak valid` |
| 400 | `status_baru` kosong | `status_baru wajib diisi` |
| 400 | `catatan` bukan teks atau lebih dari 255 karakter | `catatan harus berupa teks maksimal 255 karakter` |
| 400 | `status_baru` bukan nilai di Bagian 3 | `Status baru tidak dikenal` |
| 401 | Header Authorization kosong atau bukan Bearer | `Token tidak ada` |
| 401 | Token salah atau kedaluwarsa | `Token tidak valid atau kedaluwarsa` |
| 403 | Peran bukan admin atau agen | `Tidak punya hak akses` |
| 404 | Transaksi tidak ada | `Transaksi tidak ditemukan` |
| 409 | Perpindahan tidak diizinkan | `Status tidak boleh pindah dari <lama> ke <baru>` |
| 409 | `menunggu_pelunasan` untuk transaksi bukan tunai bertahap | `Status ini hanya untuk tunai bertahap` |
| 409 | Status KPR untuk transaksi bukan KPR | `Status ini hanya untuk transaksi KPR` |
| 500 | Kesalahan server | `Terjadi kesalahan pada server` |

**Efek database:**
- `transaksi.status` selalu diubah ke `status_baru`.
- Khusus status KPR, kolom berikut ikut diisi:

| `status_baru` | `status_kpr` | Tanggal yang diisi |
| --- | --- | --- |
| `menunggu_kpr` | `diajukan` | `tanggal_pengajuan_kpr` |
| `kpr_disetujui` | `disetujui` | `tanggal_keputusan_kpr` |
| `kpr_ditolak` | `ditolak` | `tanggal_keputusan_kpr` |

  Pada ketiganya, `diperbarui_kpr_oleh` diisi id petugas dan `catatan_kpr` diisi bila `catatan` dikirim.
- `properti.status_ketersediaan` ikut berubah:

| `status_baru` | Status properti |
| --- | --- |
| `dp_dibayar` | `dipesan` |
| `lunas` | `terjual` |
| `dibatalkan` | `tersedia`, hanya jika tidak ada transaksi lain di properti itu yang statusnya bukan `dibatalkan` (lihat Bagian 5.1) |

- Semua perubahan berjalan dalam satu transaksi database: jika satu gagal, semuanya dibatalkan.

**Untuk Mei (verifikasi pembayaran):** backend pembayaran tidak perlu memanggil endpoint ini lewat HTTP. Panggil fungsi yang sama langsung dari backend:

```javascript
import { perbaruiStatusTransaksi } from "../services/transaksi.service.js";

// idTransaksi, statusBaru, idPetugas (admin/agen yang memverifikasi), catatan (opsional)
await perbaruiStatusTransaksi(idTransaksi, "dp_dibayar", idPetugas);
```

Fungsi melempar error berstatus 400/404/409 (properti `err.status`) bila perpindahan tidak sah. Tangkap error itu dan teruskan ke response.

**Hasil Postman :**

| Kasus | Status | Hasil |
| --- | --- | --- |
| Tunai penuh: `menunggu_pembayaran` ke `lunas` | 200 | Lulus |
| Tunai bertahap: `menunggu_dp` ke `dp_dibayar` (properti jadi `dipesan`) | 200 | Lulus |
| Tunai bertahap: `dp_dibayar` ke `menunggu_pelunasan` ke `lunas` | 200 | Lulus |
| KPR: `menunggu_dp` ke `dp_dibayar` ke `menunggu_kpr` ke `kpr_disetujui` ke `lunas` (properti jadi `terjual`) | 200 | Lulus |
| `kpr_disetujui` belum membuat properti `terjual` | 200 | Lulus |
| Perpindahan tidak sah (`menunggu_pembayaran` ke `kpr_disetujui`) | 409 | Lulus |
| Status akhir diubah (`lunas` ke `dibatalkan`) | 409 | Lulus |
| Tunai ke status KPR (`menunggu_kpr`) | 409 | Lulus |
| Status tidak dikenal | 400 | Lulus |
| ID transaksi tidak ada | 404 | Lulus |
| Token pelanggan mengubah status | 403 | Lulus |
| Token admin: `menunggu_pembayaran` ke `lunas` | 200 | Lulus |
| Tanpa token | 401 | Lulus |
| `dibatalkan` dari status non-akhir (`menunggu_dp`, `dp_dibayar`, `menunggu_pembayaran`) | 200 | Lulus |
| `dibatalkan` saat transaksi lain masih berjalan: properti tetap `dipesan` | 200 | Lulus |
| `dibatalkan` tanpa transaksi lain: properti kembali `tersedia` | 200 | Lulus |
| `status_baru` kosong | 400 | Lulus |

**Belum diuji:** `kpr_ditolak`, `:id` bukan angka, token salah/kedaluwarsa pada endpoint ini, dan peran `agen`.

**Aturan yang sudah disepakati:**
- Saat `dibatalkan`, properti kembali `tersedia` hanya jika tidak ada transaksi lain di properti itu yang statusnya bukan `dibatalkan` (aturan lengkap di Bagian 5.1).
- Properti dengan `aktif = false` tidak boleh dipesan (404).
- Satu properti hanya boleh punya satu transaksi aktif, yaitu status selain `dibatalkan` (409).
### 1.3 Endpoint Kunjungan (Tiar)

**Fungsi:** pelanggan mengajukan jadwal kunjungan ke properti, lalu admin melihat dan mengubah statusnya. Data tersimpan di tabel `kunjungan`.

**Autentikasi:** semua endpoint wajib login (`wajibMasuk`). Header: `Authorization: Bearer <token>`. `id_pengguna` diambil dari token, bukan dari body.

| Method | Endpoint | Peran | Fungsi |
| --- | --- | --- | --- |
| POST | /api/kunjungan | Semua yang login | Mengajukan kunjungan |
| GET | /api/kunjungan | Admin: semua. Lainnya: milik sendiri | Daftar kunjungan |
| GET | /api/kunjungan/:id | Admin atau pemilik | Detail kunjungan |
| PATCH | /api/kunjungan/:id/status | Admin | Mengubah status |

#### POST /api/kunjungan

**Request body (JSON):**

| Field | Tipe | Wajib | Keterangan |
| --- | --- | --- | --- |
| `id_properti` | angka | Ya | Properti harus ada, `aktif = true`, dan `status_ketersediaan = 'tersedia'`. |
| `tanggal_kunjungan` | string `YYYY-MM-DD` | Ya | Tidak boleh sebelum hari ini. |
| `waktu_kunjungan` | string `HH:MM` | Ya | Format jam valid. |
| `pesan` | string | Tidak | Formulir web mengisinya dengan nama, nomor WhatsApp, dan catatan pelanggan. |

**Contoh request:**

```json
{
  "id_properti": 1,
  "tanggal_kunjungan": "2026-12-10",
  "waktu_kunjungan": "10:00",
  "pesan": "Nama: Budi Santoso | WhatsApp: 0821 1231 3423"
}
```

**Response sukses (201 Created)**, contoh:

```json
{
  "success": true,
  "message": "Kunjungan berhasil diajukan",
  "data": {
    "id_kunjungan": 1,
    "id_pengguna": 3,
    "id_properti": 1,
    "tanggal_kunjungan": "2026-12-10",
    "waktu_kunjungan": "10:00:00",
    "status": "tertunda",
    "pesan": "Nama: Budi Santoso | WhatsApp: 0821 1231 3423",
    "dibuat_pada": "2026-12-06T03:00:00.000Z"
  }
}
```

**Response gagal:**

| Status | Kondisi | Pesan |
| --- | --- | --- |
| 400 | Tanggal sebelum hari ini | `Tanggal kunjungan tidak boleh sebelum hari ini` |
| 400 | Tanggal atau waktu tidak valid | `Tanggal atau waktu tidak valid` |
| 401 | Header Authorization kosong | `Token tidak ada` |
| 404 | Properti tidak ada | `Properti tidak ditemukan` |
| 409 | Properti nonaktif atau bukan `tersedia` | `Properti sudah tidak tersedia untuk kunjungan` |

#### GET /api/kunjungan

Admin mendapat semua kunjungan, pengguna lain hanya miliknya. Urutan: tanggal dan waktu terbaru dulu. Setiap item memuat `id_kunjungan`, `id_pengguna`, `id_properti`, `nama_pengguna`, `nama_properti`, `tanggal_kunjungan`, `waktu_kunjungan`, `status`, `pesan`, `dibuat_pada`.

#### GET /api/kunjungan/:id

Detail satu kunjungan. Admin boleh melihat semuanya, pelanggan hanya miliknya sendiri.

#### PATCH /api/kunjungan/:id/status

Hanya admin (`wajibPeran("admin")`). Pelanggan ditolak dengan 403.

**Request body:** `{ "status": "dikonfirmasi" }`

**Nilai status kunjungan:**

| Status | Keterangan |
| --- | --- |
| `tertunda` | Permintaan baru (nilai awal) |
| `dikonfirmasi` | Jadwal disetujui |
| `selesai` | Kunjungan selesai |
| `dibatalkan` | Kunjungan dibatalkan |

Catatan: dokumen tugas menyebut `menunggu`, tetapi nilai yang sah di database (CHECK constraint) adalah `tertunda`.

**Sudah diuji:** `POST /api/kunjungan` (pelanggan), `GET /api/kunjungan` (admin, memuat nama pelanggan dan properti), dan `PATCH /api/kunjungan/:id/status` (admin, perubahan tersimpan setelah refresh).

**Efek database:** `POST` menambah baris di `kunjungan`. `PATCH` mengubah kolom `status` di `kunjungan`. `GET` membaca `kunjungan` dengan `JOIN` ke `pengguna` dan `properti`.

**Hasil pengujian (6 Desember 2026):** dikirim lewat PowerShell `Invoke-WebRequest` ke `http://localhost:5000`, dengan token dari `POST /api/masuk`.

| Request | Token | Status | Hasil |
| --- | --- | --- | --- |
| `POST /api/kunjungan` | pelanggan | 201 | Kunjungan baru tersimpan, `status` = `tertunda`, `id_pengguna` dari token |
| `PATCH /api/kunjungan/23/status` | pelanggan | 403 | `Tidak punya hak akses` |
| `PATCH /api/kunjungan/23/status` | admin | 200 | `status` berubah menjadi `dikonfirmasi` |

**Belum diuji:** `GET /api/kunjungan/:id` dan peran `agen`. Saat ini `PATCH` hanya mengizinkan `admin`.

### 1.3 GET /api/transaksi (Sri)

**Fungsi:** mengambil daftar transaksi beserta data pelanggan, properti, dan bank, untuk halaman admin (`/admin/kpr`). Setiap transaksi memuat `transisi_tersedia`, yaitu status tujuan yang boleh dipilih dari status sekarang. Daftar ini dihitung server dengan aturan yang sama seperti PATCH (Bagian 5.2 dan aturan jalur), jadi frontend tidak boleh membuat peta transisi sendiri.

**Autentikasi:** `wajibMasuk` lalu `wajibPeran("admin", "agen")`. Header: `Authorization: Bearer <token>`.

**Query (semua opsional):**

| Parameter | Nilai | Keterangan |
| --- | --- | --- |
| `status` | salah satu nilai Bagian 3 | Hanya transaksi dengan status ini |
| `jenis_pelunasan` | `tunai` atau `kpr` | Hanya transaksi dengan jenis ini |

Urutan: `tanggal_transaksi` terbaru dulu. Belum ada paginasi (cukup untuk sekitar 50 data); akan ditambah bila data membesar.

**Contoh: `GET /api/transaksi?jenis_pelunasan=kpr&status=menunggu_kpr`**

```json
{
  "success": true,
  "message": "Daftar transaksi berhasil diambil",
  "data": [
    {
      "id_transaksi": 7,
      "kode": "TRX-1796361472841",
      "tanggal_transaksi": "2026-12-03T22:17:55.046Z",
      "status": "menunggu_kpr",
      "jenis_pelunasan": "kpr",
      "skema_pembayaran": null,
      "dp_persen": "20.00",
      "total_nilai": "1250000000.00",
      "status_kpr": "diajukan",
      "catatan_kpr": null,
      "tanggal_pengajuan_kpr": "2026-12-03T23:06:35.325Z",
      "tanggal_keputusan_kpr": null,
      "pelanggan": { "id_pengguna": 8, "nama": "Sri Pelanggan", "email": "sri.pelanggan@gmail.com" },
      "properti": { "id_properti": 1, "nama": "Rumah Contoh" },
      "bank": { "id_bank": 1, "nama_bank": "Bank Contoh" },
      "transisi_tersedia": ["kpr_disetujui", "kpr_ditolak", "dibatalkan"]
    }
  ]
}
```

`bank` bernilai `null` untuk transaksi tunai. Data pengguna hanya `id_pengguna`, `nama`, dan `email`; kolom `kata_sandi_hash` tidak pernah dikirim.

**Response gagal:**

| Status | Kondisi | Pesan |
| --- | --- | --- |
| 400 | `status` bukan nilai Bagian 3 (atau dikirim lebih dari satu) | `Filter status tidak valid` |
| 400 | `jenis_pelunasan` bukan `tunai`/`kpr` | `Filter jenis_pelunasan tidak valid` |
| 401 | Header Authorization kosong atau bukan Bearer | `Token tidak ada` |
| 401 | Token salah atau kedaluwarsa | `Token tidak valid atau kedaluwarsa` |
| 403 | Peran bukan admin atau agen | `Tidak punya hak akses` |
| 500 | Kesalahan server | `Terjadi kesalahan pada server` |


**Hasil Pengujian Postman (6 Desember 2026):**

| Kasus | Status | Hasil |
| --- | --- | --- |
| GET seluruh transaksi | 200 | Lulus — berhasil mengambil daftar transaksi |
| GET dengan filter `jenis_pelunasan=kpr` | 200 | Lulus — berhasil mengambil transaksi KPR |
| GET dengan filter `status=dibatalkan` | 200 | Lulus — berhasil mengambil transaksi yang dibatalkan |
| GET dengan filter status tidak valid | 400 | Lulus — permintaan ditolak dengan pesan validasi |
| GET tanpa token | 401 | Lulus — akses ditolak karena token tidak ada |
| GET menggunakan token pelanggan | 403 | Lulus — akses ditolak karena peran tidak memiliki hak akses |

**Hasil Pengujian Halaman Admin KPR (6 Desember 2026):**

| Kasus | Hasil |
| --- | --- |
| Membuka halaman `/admin/kpr` | Lulus |
| Menampilkan data transaksi | Lulus |
| Tombol perubahan status mengikuti `transisi_tersedia` dari backend | Lulus |
| Mencatat pengajuan ke bank | Lulus |
| Mencatat keputusan penolakan bank | Lulus |
| Membatalkan transaksi | Lulus |
| Memastikan properti ID 5 kembali menjadi `tersedia` setelah pembatalan | Lulus — diverifikasi melalui SQL |

## 2. Nilai Status Properti (diisi: Bunga)

- `tersedia`
- `dipesan`
- `terjual`

### Catatan API Properti

- `GET /api/properti` mengambil seluruh data properti.
- `GET /api/properti/:id` mengambil detail properti berdasarkan ID.
- `GET /api/properti/:id/foto` mengambil daftar foto berdasarkan ID properti.
- `harga_jual` dan `harga_sewa` dikirim sebagai string karena kolom database bertipe `numeric`. Frontend perlu menggunakan `Number()` sebelum melakukan perhitungan.
- `POST /api/properti/:id/foto` hanya dapat diakses admin menggunakan token Bearer.
- Upload menggunakan `multipart/form-data` dengan nama field `foto`.
- Satu permintaan hanya menerima satu file JPG/JPEG dengan ukuran maksimal 5 MB.
- File disimpan di bucket Supabase Storage `foto-properti`, pada folder berdasarkan ID properti.
- Upload baru menggantikan referensi foto utama sebelumnya di tabel `foto_properti`.
- Frontend mengunggah foto secara terpisah setelah properti berhasil dibuat atau ketika foto properti diedit.
- Data pada endpoint daftar properti dan foto berbentuk array, sedangkan detail properti berbentuk objek.
- Jika properti tidak memiliki foto, data foto dapat berupa array kosong.

### Catatan API Bank

- `GET /api/bank` hanya mengambil bank dengan `status_aktif = true`.
- Endpoint tidak memerlukan autentikasi karena hanya membaca data.
- Data diurutkan berdasarkan `nama_bank`.
- Respons berupa array objek yang berisi `id_bank` dan `nama_bank`.

**Hasil Pengujian Postman (4 Desember 2026):**

| Kasus | Status | Hasil |
| --- | --- | --- |
| GET `/api/properti` | 200 | Lulus — berhasil mengambil 12 data properti |
| GET `/api/properti/4` | 200 | Lulus — berhasil mengambil detail The Skyline Premium Residence |
| GET `/api/properti/4/foto` | 200 | Lulus — berhasil mengambil URL foto dari Supabase Storage |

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

## 5. Perpindahan Status (Sri)

Perpindahan status dilakukan lewat `perbaruiStatusTransaksi()` (atau `PATCH /api/transaksi/:id/status`). Jangan mengubah kolom `status` di tabel `transaksi` atau `status_ketersediaan` di tabel `properti` secara langsung.

### 5.1 Pemicu dan efeknya

| Pemicu | Jalur | Status Transaksi Baru | Status Properti Baru |
| --- | --- | --- | --- |
| Pembayaran penuh terverifikasi | Tunai penuh | `lunas` | `terjual` |
| DP terverifikasi | Tunai bertahap, KPR | `dp_dibayar` | `dipesan` |
| Menunggu sisa pelunasan | Tunai bertahap | `menunggu_pelunasan` | tidak berubah (`dipesan`) |
| Pelunasan terverifikasi | Tunai bertahap | `lunas` | `terjual` |
| Pengajuan KPR ke bank dicatat | KPR | `menunggu_kpr` | tidak berubah (`dipesan`) |
| Bank menyetujui KPR (dicatat admin) | KPR | `kpr_disetujui` | tidak berubah (`dipesan`) |
| Bank menolak KPR (dicatat admin) | KPR | `kpr_ditolak` | tidak berubah (`dipesan`) |
| Dana pencairan KPR diterima penjual | KPR | `lunas` | `terjual` |
| Transaksi dihentikan sesuai kesepakatan | Semua | `dibatalkan` | `tersedia` (lihat catatan) |

Catatan:
- `kpr_disetujui` **belum** berarti `lunas`. Transaksi baru `lunas` setelah dana pencairan benar-benar diterima penjual.
- Hanya pembayaran berstatus `berhasil` (Bagian 4) yang boleh memicu perpindahan ke `dp_dibayar` atau `lunas`.
- Saat `dibatalkan`, properti kembali `tersedia` **hanya jika** tidak ada transaksi lain di properti itu yang statusnya bukan `dibatalkan`. Jika masih ada, status properti tidak berubah. Transaksi `lunas` ikut dihitung sebagai penahan, karena properti yang `terjual` tidak boleh dibuka kembali. Disepakati tim (Mei).
- `kpr_ditolak` tidak mengubah status properti: properti tetap `dipesan` sampai admin membatalkan transaksi secara manual. Disepakati tim (Mei).

### 5.2 Peta perpindahan yang diizinkan

| Status sekarang | Boleh pindah ke |
| --- | --- |
| `menunggu_pembayaran` | `lunas`, `dibatalkan` |
| `menunggu_dp` | `dp_dibayar`, `dibatalkan` |
| `dp_dibayar` | `menunggu_pelunasan` (hanya tunai bertahap), `menunggu_kpr` (hanya KPR), `dibatalkan` |
| `menunggu_pelunasan` | `lunas`, `dibatalkan` |
| `menunggu_kpr` | `kpr_disetujui`, `kpr_ditolak`, `dibatalkan` |
| `kpr_disetujui` | `lunas`, `dibatalkan` |
| `kpr_ditolak` | `dibatalkan` |
| `lunas` | (status akhir, tidak bisa diubah) |
| `dibatalkan` | (status akhir, tidak bisa diubah) |

Perpindahan di luar tabel ini ditolak dengan status 409.

## 6. Daftar Periksa Serah-Terima

- [ ] Friska: repo, kerangka, rute kosong di main
- [ ] Mei: skema 12 tabel dan data induk di main
- [x] Sri: API transaksi dan perbaruiStatusTransaksi() di main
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

---

## Modul Pembayaran (Meisrik Wahyuni)

### 1. Status Pembayaran
Berikut adalah daftar status pembayaran yang dikelola dalam modul ini:
- `tertunda`: Tagihan dibuat, pembayaran belum diterima.
- `menunggu_verifikasi`: Bukti transfer diunggah dan menunggu pemeriksaan admin.
- `berhasil`: Penerimaan dana telah diverifikasi admin.
- `gagal`: Bukti tidak valid atau pembayaran ditolak.
- `kedaluwarsa`: Tagihan melewati batas waktu tanpa penyelesaian.

### 2. Daftar API Endpoint

#### 2.1. Buat Pembayaran Baru
- **Method:** `POST`
- **URL:** `/api/pembayaran`
- **Autentikasi:** Bearer Token (Pelanggan)
- **Request Body:**
  ```json
  {
    "id_transaksi": 10,
    "jenis": "PELUNASAN",
    "metode": "transfer_bank",
    "nominal": 250000000,
    "batas_bayar": "2026-12-31T23:59:59"
  }
