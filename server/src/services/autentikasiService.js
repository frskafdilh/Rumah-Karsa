import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/database.js";

export class GalatAplikasi extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function buatToken(id_pengguna, peran) {
  return jwt.sign({ sub: id_pengguna, peran }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

export async function daftarPengguna({ nama, email, kata_sandi }) {
  const emailBersih = email.trim().toLowerCase();

  const ada = await pool.query("SELECT 1 FROM pengguna WHERE email = $1", [
    emailBersih,
  ]);

  if (ada.rowCount > 0) {
    throw new GalatAplikasi(409, "Email sudah terdaftar");
  }

  const peran = await pool.query(
    "SELECT id_peran FROM peran WHERE nama_peran = 'pelanggan'"
  );

  if (peran.rowCount === 0) {
    throw new GalatAplikasi(500, "Peran pelanggan belum ada");
  }

  const hash = await bcrypt.hash(kata_sandi, 10);

  try {
    const hasil = await pool.query(
      `INSERT INTO pengguna (nama, email, kata_sandi_hash, id_peran)
       VALUES ($1, $2, $3, $4)
       RETURNING id_pengguna, nama, email`,
      [nama.trim(), emailBersih, hash, peran.rows[0].id_peran]
    );

    const p = hasil.rows[0];

    return {
      token: buatToken(p.id_pengguna, "pelanggan"),
      pengguna: { ...p, peran: "pelanggan" },
    };
  } catch (err) {
    if (err.code === "23505") {
      throw new GalatAplikasi(409, "Email sudah terdaftar");
    }

    throw err;
  }
}

export async function masukPengguna({ email, kata_sandi }) {
  const hasil = await pool.query(
    `SELECT p.id_pengguna, p.nama, p.email, p.kata_sandi_hash, r.nama_peran
     FROM pengguna p
     JOIN peran r ON r.id_peran = p.id_peran
     WHERE p.email = $1`,
    [email.trim().toLowerCase()]
  );

  const p = hasil.rows[0];

  const cocok = p && (await bcrypt.compare(kata_sandi, p.kata_sandi_hash));

  if (!cocok) {
    throw new GalatAplikasi(401, "Email atau kata sandi salah");
  }

  if (!["admin", "pelanggan"].includes(p.nama_peran)) {
    throw new GalatAplikasi(403, "Akun Agen tidak memiliki akses login.");
  }

  return {
    token: buatToken(p.id_pengguna, p.nama_peran),
    pengguna: {
      id_pengguna: p.id_pengguna,
      nama: p.nama,
      email: p.email,
      peran: p.nama_peran,
    },
  };
}
