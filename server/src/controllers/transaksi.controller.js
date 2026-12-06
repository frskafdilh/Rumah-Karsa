import * as transaksiService from "../services/transaksi.service.js";

export async function buatTransaksi(req, res) {
  try {
    const data = await transaksiService.buatTransaksi(req.pengguna.id_pengguna, req.body);

    res.status(201).json({
      success: true,
      message: "Transaksi berhasil dibuat",
      data,
    });
  } catch (err) {
    const status = err.status || 500;

    // Detail error teknis hanya ditampilkan di terminal server
    if (status === 500) console.error(err);

    res.status(status).json({
      success: false,
      message: status === 500 ? "Terjadi kesalahan pada server" : err.message,
    });
  }
}

export async function perbaruiStatus(req, res) {
  try {
    const idTransaksi = Number(req.params.id);
    const { status_baru, catatan } = req.body;

    if (!Number.isInteger(idTransaksi) || idTransaksi < 1) {
      return res.status(400).json({ success: false, message: "ID transaksi tidak valid" });
    }
    if (!status_baru) {
      return res.status(400).json({ success: false, message: "status_baru wajib diisi" });
    }

    if (
      catatan !== undefined && catatan !== null &&
      (typeof catatan !== "string" || catatan.length > 255)
    ) {
      return res.status(400).json({
        success: false,
        message: "catatan harus berupa teks maksimal 255 karakter",
      });
    }

    const data = await transaksiService.perbaruiStatusTransaksi(
      idTransaksi,
      status_baru,
      req.pengguna.id_pengguna,
      catatan
    );

    res.status(200).json({
      success: true,
      message: "Status transaksi berhasil diperbarui",
      data,
    });
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(err);

    res.status(status).json({
      success: false,
      message: status === 500 ? "Terjadi kesalahan pada server" : err.message,
    });
  }
}

export async function daftarTransaksi(req, res) {
  try {
    const data = await transaksiService.daftarTransaksi(req.query);
    res.status(200).json({
      success: true,
      message: "Daftar transaksi berhasil diambil",
      data,
    });
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({
      success: false,
      message: status === 500 ? "Terjadi kesalahan pada server" : err.message,
    });
  }
}