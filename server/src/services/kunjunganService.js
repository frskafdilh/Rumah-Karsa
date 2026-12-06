import pool from "../config/database.js";

const KOLOM = `id_kunjungan, id_pengguna, id_properti,
  tanggal_kunjungan::text AS tanggal_kunjungan,
  waktu_kunjungan::text AS waktu_kunjungan,
  status, pesan, dibuat_pada`;

const KOLOM_DAFTAR = `k.id_kunjungan, k.id_pengguna, k.id_properti,
  p.nama AS nama_pengguna,
  pr.nama AS nama_properti,
  k.tanggal_kunjungan::text AS tanggal_kunjungan,
  k.waktu_kunjungan::text AS waktu_kunjungan,
  k.status, k.pesan, k.dibuat_pada`;



export async function buatKunjungan({
  idPengguna,
  idProperti,
  tanggal,
  waktu,
  pesan,
}) {
  const properti = await pool.query(
    `SELECT aktif, status_ketersediaan
     FROM properti
     WHERE id_properti = $1`,
    [idProperti]
  );

  if (properti.rows.length === 0) {
    const error = new Error("Properti tidak ditemukan");
    error.code = "PROPERTI_TIDAK_DITEMUKAN";
    throw error;
  }

  const dataProperti = properti.rows[0];

  if (
    !dataProperti.aktif ||
    dataProperti.status_ketersediaan !== "tersedia"
  ) {
    const error = new Error("Properti tidak tersedia");
    error.code = "PROPERTI_TIDAK_TERSEDIA";
    throw error;
  }

  const hasil = await pool.query(
    `INSERT INTO kunjungan (
      id_pengguna,
      id_properti,
      tanggal_kunjungan,
      waktu_kunjungan,
      pesan
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING ${KOLOM}`,
    [idPengguna, idProperti, tanggal, waktu, pesan || null]
  );

  return hasil.rows[0];
}

export async function ambilDaftarKunjungan(idPengguna = null) {
  let sql = `SELECT ${KOLOM_DAFTAR}
    FROM kunjungan k
    JOIN pengguna p ON p.id_pengguna = k.id_pengguna
    JOIN properti pr ON pr.id_properti = k.id_properti`;
  const nilai = [];

  if (idPengguna !== null) {
    sql += " WHERE k.id_pengguna = $1";
    nilai.push(idPengguna);
  }

  sql += " ORDER BY k.tanggal_kunjungan DESC, k.waktu_kunjungan DESC";

  const hasil = await pool.query(sql, nilai);
  return hasil.rows;
}

export async function ambilKunjunganById(id) {
  const hasil = await pool.query(
    `SELECT ${KOLOM}
     FROM kunjungan
     WHERE id_kunjungan = $1`,
    [id]
  );

  return hasil.rows[0] || null;
}

export async function ubahStatusKunjungan(id, status) {
  const hasil = await pool.query(
    `UPDATE kunjungan
     SET status = $1
     WHERE id_kunjungan = $2
     RETURNING ${KOLOM}`,
    [status, id]
  );

  return hasil.rows[0] || null;
}