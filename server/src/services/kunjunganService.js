
import pool from "../config/database.js";

const KOLOM = `id_kunjungan, id_pengguna, id_properti,
  tanggal_kunjungan::text AS tanggal_kunjungan,
  waktu_kunjungan::text AS waktu_kunjungan,
  status, pesan, dibuat_pada`;

export async function buatKunjungan({
  idPengguna,
  idProperti,
  tanggal,
  waktu,
  pesan,
}) {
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
  let sql = `SELECT ${KOLOM} FROM kunjungan`;
  const nilai = [];

  if (idPengguna !== null) {
    sql += " WHERE id_pengguna = $1";
    nilai.push(idPengguna);
  }

  sql += " ORDER BY tanggal_kunjungan DESC, waktu_kunjungan DESC";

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