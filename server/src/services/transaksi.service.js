import pool from "../config/database.js";

function galat(status, pesan) {
  return Object.assign(new Error(pesan), { status });
}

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

const STATUS_PROPERTI = {
  dp_dibayar: "dipesan",
  lunas: "terjual",
  dibatalkan: "tersedia",
};

const STATUS_KPR = {
  menunggu_kpr: "diajukan",
  kpr_disetujui: "disetujui",
  kpr_ditolak: "ditolak",
};

function alasanDitolak(trx, tujuan) {
  if (!TRANSISI[trx.status].includes(tujuan)) {
    return `Status tidak boleh pindah dari ${trx.status} ke ${tujuan}`;
  }
  if (tujuan === "menunggu_pelunasan" && trx.skema_pembayaran !== "bertahap") {
    return "Status ini hanya untuk tunai bertahap";
  }
  if (STATUS_KPR[tujuan] && trx.jenis_pelunasan !== "kpr") {
    return "Status ini hanya untuk transaksi KPR";
  }
  return null;
}

function hitungTransisiTersedia(trx) {
  return Object.keys(TRANSISI).filter((tujuan) => alasanDitolak(trx, tujuan) === null);
}

export async function buatTransaksi(idPengguna, body) {
  const { id_properti, jenis_pelunasan, skema_pembayaran, id_bank } = body;
  const dpPersen =
    body.dp_persen === undefined || body.dp_persen === null
      ? null
      : Number(body.dp_persen);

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

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const resProperti = await client.query(
      `SELECT id_properti, harga_jual, dijual, status_ketersediaan, aktif
       FROM properti WHERE id_properti = $1 FOR UPDATE`,
      [id_properti]
    );
    const properti = resProperti.rows[0];
    if (!properti || properti.aktif === false) {
      throw galat(404, "Properti tidak ditemukan");
    }
    if (!properti.dijual || properti.harga_jual === null) {
      throw galat(409, "Properti ini tidak dijual");
    }
    if (properti.status_ketersediaan !== "tersedia") {
      throw galat(409, "Properti tidak tersedia");
    }

    const resAktif = await client.query(
      `SELECT 1 FROM transaksi
       WHERE id_properti = $1 AND status <> 'dibatalkan'
       LIMIT 1`,
      [id_properti]
    );
    if (resAktif.rows.length > 0) {
      throw galat(409, "Properti ini sudah memiliki pemesanan aktif");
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

export async function perbaruiStatusTransaksi(idTransaksi, statusBaru, idPetugas, catatan = null, clientOpsional = null) {
  if (!Object.hasOwn(TRANSISI, statusBaru)) {
    throw galat(400, "Status baru tidak dikenal");
  }

  const client = clientOpsional || (await pool.connect());
  const harusReleaseClient = !clientOpsional;

  try {
    if (!clientOpsional) await client.query("BEGIN");

    const resTrx = await client.query(
      "SELECT * FROM transaksi WHERE id_transaksi = $1 FOR UPDATE",
      [idTransaksi]
    );
    const trx = resTrx.rows[0];
    if (!trx) throw galat(404, "Transaksi tidak ditemukan");

    const alasan = alasanDitolak(trx, statusBaru);
    if (alasan) throw galat(409, alasan);

    if (statusBaru === "lunas") {
      const resTotal = await client.query(
        `SELECT COALESCE(SUM(nominal), 0) AS total_berhasil
         FROM pembayaran WHERE id_transaksi = $1 AND status = 'berhasil'`,
        [idTransaksi]
      );
      if (Number(resTotal.rows[0].total_berhasil) < Number(trx.total_nilai)) {
        throw galat(409, "Transaksi belum bisa lunas karena pembayaran berhasil belum memenuhi total nilai");
      }
    }

    let transaksiBaru;
    const statusKpr = STATUS_KPR[statusBaru];

    if (statusKpr) {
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

    let statusProperti = STATUS_PROPERTI[statusBaru];

    if (statusBaru === "dibatalkan") {
      const resLain = await client.query(
        `SELECT 1 FROM transaksi
         WHERE id_properti = $1 AND id_transaksi <> $2 AND status <> 'dibatalkan'
         LIMIT 1`,
        [trx.id_properti, idTransaksi]
      );
      if (resLain.rows.length > 0) statusProperti = null;
    }

    if (statusProperti) {
      await client.query(
        "UPDATE properti SET status_ketersediaan = $1 WHERE id_properti = $2",
        [statusProperti, trx.id_properti]
      );
    }

    if (!clientOpsional) await client.query("COMMIT");
    return transaksiBaru;
  } catch (err) {
    if (!clientOpsional) await client.query("ROLLBACK");
    throw err;
  } finally {
    if (harusReleaseClient) client.release();
  }
}

export async function daftarTransaksi({ status, jenis_pelunasan } = {}) {
  if (status !== undefined && (typeof status !== "string" || !Object.hasOwn(TRANSISI, status))) {
    throw galat(400, "Filter status tidak valid");
  }
  if (
    jenis_pelunasan !== undefined &&
    (typeof jenis_pelunasan !== "string" || !["tunai", "kpr"].includes(jenis_pelunasan))
  ) {
    throw galat(400, "Filter jenis_pelunasan tidak valid");
  }

  const kondisi = [];
  const nilai = [];
  if (status !== undefined) {
    nilai.push(status);
    kondisi.push(`t.status = $${nilai.length}`);
  }
  if (jenis_pelunasan !== undefined) {
    nilai.push(jenis_pelunasan);
    kondisi.push(`t.jenis_pelunasan = $${nilai.length}`);
  }
  const where = kondisi.length ? `WHERE ${kondisi.join(" AND ")}` : "";

  const res = await pool.query(
    `SELECT t.id_transaksi, t.kode, t.tanggal_transaksi, t.status, t.jenis_pelunasan,
            t.skema_pembayaran, t.dp_persen, t.total_nilai, t.status_kpr, t.catatan_kpr,
            t.tanggal_pengajuan_kpr, t.tanggal_keputusan_kpr,
            p.id_pengguna, p.nama AS nama_pelanggan, p.email AS email_pelanggan,
            pr.id_properti, pr.nama AS nama_properti,
            b.id_bank, b.nama_bank
     FROM transaksi t
     JOIN pengguna p ON p.id_pengguna = t.id_pengguna
     JOIN properti pr ON pr.id_properti = t.id_properti
     LEFT JOIN bank b ON b.id_bank = t.id_bank
     ${where}
     ORDER BY t.tanggal_transaksi DESC, t.id_transaksi DESC`,
    nilai
  );

  return res.rows.map((r) => ({
    id_transaksi: r.id_transaksi,
    kode: r.kode,
    tanggal_transaksi: r.tanggal_transaksi,
    status: r.status,
    jenis_pelunasan: r.jenis_pelunasan,
    skema_pembayaran: r.skema_pembayaran,
    dp_persen: r.dp_persen,
    total_nilai: r.total_nilai,
    status_kpr: r.status_kpr,
    catatan_kpr: r.catatan_kpr,
    tanggal_pengajuan_kpr: r.tanggal_pengajuan_kpr,
    tanggal_keputusan_kpr: r.tanggal_keputusan_kpr,
    pelanggan: { id_pengguna: r.id_pengguna, nama: r.nama_pelanggan, email: r.email_pelanggan },
    properti: { id_properti: r.id_properti, nama: r.nama_properti },
    bank: r.id_bank ? { id_bank: r.id_bank, nama_bank: r.nama_bank } : null,
    transisi_tersedia: hitungTransisiTersedia(r),
  }));
}