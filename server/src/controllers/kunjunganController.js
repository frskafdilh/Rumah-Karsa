
import * as kunjunganService from "../services/kunjunganService.js";

const STATUS_VALID = [
  "tertunda",
  "dikonfirmasi",
  "selesai",
  "dibatalkan",
];

const FORMAT_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;
const FORMAT_WAKTU = /^([01]\d|2[0-3]):[0-5]\d$/;

function kirim(res, kode, success, message, data) {
  const body = { success, message };

  if (data !== undefined) {
    body.data = data;
  }

  return res.status(kode).json(body);
}

function tanganiError(res, error) {
  if (error.code === "PROPERTI_TIDAK_TERSEDIA") {
    return kirim(
      res,
      409,
      false,
      "Properti sudah tidak tersedia untuk kunjungan"
    );
  }

if (error.code === "PROPERTI_TIDAK_DITEMUKAN") {
return kirim(res, 404, false, "Properti tidak ditemukan");
}

  if (error.code === "23503") {
    return kirim(
      res,
      400,
      false,
      "Properti tidak ditemukan"
    );
  }

  if (error.code === "22007" || error.code === "22008") {
    return kirim(
      res,
      400,
      false,
      "Tanggal atau waktu tidak valid"
    );
  }

  if (error.code === "22P02") {
    return kirim(res, 400, false, "ID tidak valid");
  }

  console.error("Error kunjungan:", error.message);

  return kirim(
    res,
    500,
    false,
    "Terjadi kesalahan pada server"
  );
}

export async function buatKunjungan(req, res) {
  const {
    id_properti,
    tanggal_kunjungan,
    waktu_kunjungan,
    pesan,
  } = req.body || {};

  if (!id_properti || !tanggal_kunjungan || !waktu_kunjungan) {
    return kirim(
      res,
      400,
      false,
      "Properti, tanggal, dan waktu kunjungan wajib diisi"
    );
  }

  const idProperti = Number(id_properti);

  if (!Number.isInteger(idProperti) || idProperti <= 0) {
    return kirim(res, 400, false, "ID properti tidak valid");
  }

  if (
    typeof tanggal_kunjungan !== "string" ||
    !FORMAT_TANGGAL.test(tanggal_kunjungan) ||
    typeof waktu_kunjungan !== "string" ||
    !FORMAT_WAKTU.test(waktu_kunjungan)
  ) {
    return kirim(
      res,
      400,
      false,
      "Format tanggal (YYYY-MM-DD) atau waktu (HH:MM) salah"
    );
  }

  const hariIni = new Date().toLocaleDateString("en-CA");

  if (tanggal_kunjungan < hariIni) {
    return kirim(
      res,
      400,
      false,
      "Tanggal kunjungan tidak boleh sebelum hari ini"
    );
  }

  try {
    const data = await kunjunganService.buatKunjungan({
      idPengguna: req.pengguna.id_pengguna,
      idProperti,
      tanggal: tanggal_kunjungan,
      waktu: waktu_kunjungan,
      pesan,
    });

    return kirim(
      res,
      201,
      true,
      "Kunjungan berhasil diajukan",
      data
    );
  } catch (error) {
    return tanganiError(res, error);
  }
}

export async function daftarKunjungan(req, res) {
  try {
    const isAdmin = req.pengguna.peran === "admin";

    const idPengguna = isAdmin
      ? null
      : req.pengguna.id_pengguna;

    const data = await kunjunganService.ambilDaftarKunjungan(
      idPengguna
    );

    return kirim(
      res,
      200,
      true,
      "Daftar kunjungan berhasil diambil",
      data
    );
  } catch (error) {
    return tanganiError(res, error);
  }
}

export async function detailKunjungan(req, res) {
  try {
    const data = await kunjunganService.ambilKunjunganById(
      req.params.id
    );

    if (!data) {
      return kirim(res, 404, false, "Kunjungan tidak ditemukan");
    }

    const isAdmin = req.pengguna.peran === "admin";
    const isPemilik =
      Number(data.id_pengguna) ===
      Number(req.pengguna.id_pengguna);

    if (!isAdmin && !isPemilik) {
      return kirim(
        res,
        403,
        false,
        "Anda tidak memiliki akses ke kunjungan ini"
      );
    }

    return kirim(
      res,
      200,
      true,
      "Detail kunjungan berhasil diambil",
      data
    );
  } catch (error) {
    return tanganiError(res, error);
  }
}

export async function ubahStatusKunjungan(req, res) {
  const { status } = req.body || {};

  if (!STATUS_VALID.includes(status)) {
    return kirim(
      res,
      400,
      false,
      `Status harus salah satu dari: ${STATUS_VALID.join(", ")}`
    );
  }

  try {
    const data = await kunjunganService.ubahStatusKunjungan(
      req.params.id,
      status
    );

    if (!data) {
      return kirim(res, 404, false, "Kunjungan tidak ditemukan");
    }

    return kirim(
      res,
      200,
      true,
      "Status kunjungan berhasil diubah",
      data
    );
  } catch (error) {
    return tanganiError(res, error);
  }
}