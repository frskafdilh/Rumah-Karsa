import pool from "../config/database.js";

export const getAllProperti = async (req, res) => {
  try {
    const query = `
      SELECT
        p.id_properti,
        p.nama,
        p.tipe_detail,
        tp.nama_tipe,
        l.kota,
        l.provinsi,
        p.alamat,
        p.harga_jual,
        p.harga_sewa,
        p.dijual,
        p.disewakan,
        p.luas_tanah,
        p.luas_bangunan,
        p.kamar_tidur,
        p.kamar_mandi,
        p.deskripsi,
        p.fasilitas,
        p.status_ketersediaan
      FROM properti p
      JOIN tipe_properti tp
        ON p.id_tipe_properti = tp.id_tipe_properti
      JOIN lokasi l
        ON p.id_lokasi = l.id_lokasi
      ORDER BY p.id_properti ASC
    `;

    const result = await pool.query(query);

    res.status(200).json({
      success: true,
      message: "Data properti berhasil diambil",
      data: result.rows,
    });
  } catch (error) {
    console.error("Gagal mengambil properti:", error.message);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil data properti",
    });
  }
};


export const getDetailProperti = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT
        p.id_properti,
        p.nama,
        p.tipe_detail,
        tp.nama_tipe,
        l.kota,
        l.provinsi,
        p.alamat,
        p.harga_jual,
        p.harga_sewa,
        p.dijual,
        p.disewakan,
        p.luas_tanah,
        p.luas_bangunan,
        p.kamar_tidur,
        p.kamar_mandi,
        p.deskripsi,
        p.fasilitas,
        p.status_ketersediaan
      FROM properti p
      JOIN tipe_properti tp
        ON p.id_tipe_properti = tp.id_tipe_properti
      JOIN lokasi l
        ON p.id_lokasi = l.id_lokasi
      WHERE p.id_properti = $1
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Properti tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Detail properti berhasil diambil",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Gagal mengambil detail properti:", error.message);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil detail properti",
    });
  }
};


export const getFotoProperti = async (req, res) => {
  try {
    const { id } = req.params;

    const properti = await pool.query(
      "SELECT id_properti FROM properti WHERE id_properti = $1",
      [id]
    );

    if (properti.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Properti tidak ditemukan",
      });
    }

    const query = `
      SELECT
        id_foto_properti,
        id_properti,
        tautan
      FROM foto_properti
      WHERE id_properti = $1
      ORDER BY id_foto_properti ASC
    `;

    const result = await pool.query(query, [id]);

    res.status(200).json({
      success: true,
      message: "Foto properti berhasil diambil",
      data: result.rows,
    });
  } catch (error) {
    console.error("Gagal mengambil foto properti:", error.message);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil foto properti",
    });
  }
};
