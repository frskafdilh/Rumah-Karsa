import pool from "../config/database.js";

// Error yang membawa kode status HTTP
function galat(status, pesan) {
  return Object.assign(new Error(pesan), { status });
}

// Peta perpindahan status yang diizinkan
const TRANSISI = {
  menunggu_pembayaran: ["lunas", "dibatalkan"],
  menunggu_dp: ["dp_dibayar", "dibatalkan"],
  dp_dibayar: ["menunggu_pelunasan", "menunggu_kpr", "dibatalkan"],
  menunggu_pelunasan: ["lunas", "dibatalkan"],
  menunggu_kpr: ["kpr_disetujui", "kpr_ditolak", "dibatalkan"],
  kpr_disetujui: ["lunas", "dibatalkan"],
  kpr_ditolak: ["dibatalkan"],
  lunas: [],
  dibatalkan: [],
};

// Status properti yang ikut berubah saat transaksi mencapai status tertentu
const STATUS_PROPERTI = {
  dp_dibayar: "dipesan",
  lunas: "terjual",
  dibatalkan: "tersedia",
};

// Penerjemah: status transaksi -> nilai kolom status_kpr
const STATUS_KPR = {
  menunggu_kpr: "diajukan",
  kpr_disetujui: "disetujui",
  kpr_ditolak: "ditolak",
};

export async function buatTransaksi(idPengguna, body) {
  const { id_properti, jenis_pelunasan, skema_pembayaran, id_bank } = body;
  const dpPersen =
    body.dp_persen === undefined || body.dp_persen === null
      ? null
      : Number(body.dp_persen);

  // ---------- 1. Validasi input ----------
  if (!id_properti) throw galat(400, "id_properti wajib diisi");
  if (!["tunai", "kpr"].includes(jenis_pelunasan)) {
    throw galat(400, "jenis_pelunasan harus 'tunai' atau 'kpr'");
  }

  const tunaiPenuh = jenis_pelunasan === "tunai" && skema_pembayaran === "penuh";
  const tunaiBertahap = jenis_pelunasan === "tunai" && skema_pembayaran === "bertahap";
  const kpr = jenis_pelunasan === "kpr";

  if (jenis_pelunasan === "tunai" && !tunaiPenuh && !tunaiBertahap) {
    throw galat(400, "skema_pembayaran harus 'penuh' atau 'bertahap' untuk tunai");
  }
  if (tunaiPenuh && dpPersen !== null) {
    throw galat(400, "Tunai penuh tidak memakai DP");
  }
  if ((tunaiBertahap || kpr) && !(dpPersen >= 1 && dpPersen <= 99)) {
    throw galat(400, "dp_persen wajib diisi dengan angka 1-99");
  }
  if (kpr && !id_bank) throw galat(400, "id_bank wajib untuk KPR");

  // ---------- 2. Satu transaksi database ----------
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Harga diambil dari DATABASE, bukan dari frontend.
    // FOR UPDATE mengunci baris agar properti tidak dipesan dua orang bersamaan.
    const resProperti = await client.query(
      `SELECT id_properti, harga_jual, dijual, status_ketersediaan
       FROM properti WHERE id_properti = $1 FOR UPDATE`,
      [id_properti]
    );
    const properti = resProperti.rows[0];
    if (!properti) throw galat(404, "Properti tidak ditemukan");
    if (!properti.dijual || properti.harga_jual === null) {
      throw galat(409, "Properti ini tidak dijual");
    }
    if (properti.status_ketersediaan !== "tersedia") {
      throw galat(409, "Properti tidak tersedia");
    }

    if (kpr) {
      const resBank = await client.query(
        "SELECT id_bank FROM bank WHERE id_bank = $1 AND status_aktif = true",
        [id_bank]
      );
      if (resBank.rowCount === 0) {
        throw galat(404, "Bank tidak ditemukan atau tidak aktif");
      }
    }

    const statusAwal = tunaiPenuh ? "menunggu_pembayaran" : "menunggu_dp";
    const kode = `TRX-${Date.now()}`;

    const resTransaksi = await client.query(
      `INSERT INTO transaksi
         (kode, id_pengguna, id_properti, tanggal_transaksi, total_nilai,
          jenis_pelunasan, skema_pembayaran, dp_persen, id_bank, status)
       VALUES ($1, $2, $3, NOW(), $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        kode,
        idPengguna,
        id_properti,
        properti.harga_jual,
        jenis_pelunasan,
        tunaiPenuh || tunaiBertahap ? skema_pembayaran : null,
        tunaiPenuh ? null : dpPersen,
        kpr ? id_bank : null,
        statusAwal,
      ]
    );
    const transaksi = resTransaksi.rows[0];

    await client.query(
      `INSERT INTO detail_transaksi (id_transaksi, komponen, keterangan, nominal)
       VALUES ($1, 'HARGA_PROPERTI', 'Harga jual properti', $2)`,
      [transaksi.id_transaksi, properti.harga_jual]
    );

    await client.query("COMMIT");
    return transaksi;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function perbaruiStatusTransaksi(idTransaksi, statusBaru, idPetugas, catatan = null) {
  // 1. Pastikan status baru dikenal
  if (!Object.hasOwn(TRANSISI, statusBaru)) {
    throw galat(400, "Status baru tidak dikenal");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 2. Ambil transaksi (dikunci agar tidak diubah dua orang bersamaan)
    const resTrx = await client.query(
      "SELECT * FROM transaksi WHERE id_transaksi = $1 FOR UPDATE",
      [idTransaksi]
    );
    const trx = resTrx.rows[0];
    if (!trx) throw galat(404, "Transaksi tidak ditemukan");

    // 3. Cek apakah perpindahan status diizinkan
    if (!TRANSISI[trx.status].includes(statusBaru)) {
      throw galat(409, `Status tidak boleh pindah dari ${trx.status} ke ${statusBaru}`);
    }

    // 4. Cek kecocokan jalur transaksi
    if (statusBaru === "menunggu_pelunasan" && trx.skema_pembayaran !== "bertahap") {
      throw galat(409, "Status ini hanya untuk tunai bertahap");
    }
    if (STATUS_KPR[statusBaru] && trx.jenis_pelunasan !== "kpr") {
      throw galat(409, "Status ini hanya untuk transaksi KPR");
    }

    // 5. Ubah status transaksi
    let transaksiBaru;
    const statusKpr = STATUS_KPR[statusBaru];

    if (statusKpr) {
      // Perpindahan terkait KPR: isi juga kolom status_kpr, tanggal, dan petugas
      const kolomTanggal =
        statusBaru === "menunggu_kpr" ? "tanggal_pengajuan_kpr" : "tanggal_keputusan_kpr";

      const res = await client.query(
        `UPDATE transaksi
         SET status = $1, status_kpr = $2, ${kolomTanggal} = NOW(),
             diperbarui_kpr_oleh = $3, catatan_kpr = COALESCE($4, catatan_kpr)
         WHERE id_transaksi = $5
         RETURNING *`,
        [statusBaru, statusKpr, idPetugas, catatan, idTransaksi]
      );
      transaksiBaru = res.rows[0];
    } else {
      const res = await client.query(
        "UPDATE transaksi SET status = $1 WHERE id_transaksi = $2 RETURNING *",
        [statusBaru, idTransaksi]
      );
      transaksiBaru = res.rows[0];
    }

    // 6. Ubah status properti bila perlu
    const statusProperti = STATUS_PROPERTI[statusBaru];
    if (statusProperti) {
      await client.query(
        "UPDATE properti SET status_ketersediaan = $1 WHERE id_properti = $2",
        [statusProperti, trx.id_properti]
      );
    }

    await client.query("COMMIT");
    return transaksiBaru;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}