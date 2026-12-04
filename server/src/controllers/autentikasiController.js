import { daftarPengguna, masukPengguna, GalatAplikasi } from "../services/autentikasiService.js";

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function tangani(res, err) {
  if (err instanceof GalatAplikasi) {
    return res.status(err.status).json({ success: false, message: err.message });
  }
  console.error(err);
  return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server" });
}

export async function daftar(req, res) {
  const { nama, email, kata_sandi } = req.body ?? {};
  const errors = {};
  if (!nama || typeof nama !== "string" || !nama.trim()) errors.nama = "Nama wajib diisi";
  if (!email || !REGEX_EMAIL.test(email)) errors.email = "Format email tidak valid";
  if (!kata_sandi || typeof kata_sandi !== "string" || kata_sandi.length < 8) {
    errors.kata_sandi = "Kata sandi minimal 8 karakter";
  }
  if (Object.keys(errors).length) {
    return res.status(400).json({ success: false, message: "Input tidak valid", errors });
  }
  try {
    const data = await daftarPengguna({ nama, email, kata_sandi });
    return res.status(201).json({ success: true, data });
  } catch (err) {
    return tangani(res, err);
  }
}

export async function masuk(req, res) {
  const { email, kata_sandi } = req.body ?? {};
  if (!email || !kata_sandi) {
    return res.status(400).json({ success: false, message: "Email dan kata sandi wajib diisi" });
  }
  try {
    const data = await masukPengguna({ email, kata_sandi });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return tangani(res, err);
  }
}

export function keluar(_req, res) {
  return res.status(200).json({ success: true, message: "Berhasil keluar" });
}