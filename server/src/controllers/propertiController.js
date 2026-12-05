import pool from "../config/database.js";

const STATUS_TRANSAKSI_AKTIF = [
  "menunggu_pembayaran",
  "menunggu_dp",
  "dp_dibayar",
  "menunggu_pelunasan",
  "menunggu_kpr",
  "kpr_disetujui",
];

const KOLOM_PROPERTI = {
  nama: "nama",
  tipe_detail: "tipe_detail",
  id_tipe_properti: "id_tipe_properti",
  id_lokasi: "id_lokasi",
  id_agen: "id_agen",
  alamat: "alamat",
  harga_jual: "harga_jual",
  harga_sewa: "harga_sewa",
  dijual: "dijual",
  disewakan: "disewakan",
  luas_tanah: "luas_tanah",
  luas_bangunan: "luas_bangunan",
  kamar_tidur: "kamar_tidur",
  kamar_mandi: "kamar_mandi",
  deskripsi: "deskripsi",
  fasilitas: "fasilitas",
};

const QUERY_PROPERTI = `
  SELECT
    p.id_properti,
    p.nama,
    p.tipe_detail,
    p.id_tipe_properti,
    tp.nama_tipe,
    p.id_lokasi,
    l.kota,
    l.provinsi,
    p.id_agen,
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
    p.status_ketersediaan,
    p.aktif
  FROM properti p
  JOIN tipe_properti tp
    ON p.id_tipe_properti = tp.id_tipe_properti
  JOIN lokasi l
    ON p.id_lokasi = l.id_lokasi
`;

function responsError(res, status, message) {
  return res.status(status).json({
    success: false,
    message,
    data: null,
  });
}

function validasiId(id) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

function validasiProperti(body, parsial = false) {
  const wajib = ["nama", "id_tipe_properti", "id_lokasi"];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Data properti tidak valid";
  }

  if (!parsial) {
    for (const field of wajib) {
      if (body[field] === undefined || body[field] === null || body[field] === "") {
        return `${field} wajib diisi`;
      }
    }
  }

  const fieldDikenal = [...Object.keys(KOLOM_PROPERTI), "foto"];

  for (const field of Object.keys(body)) {
    if (!fieldDikenal.includes(field)) {
      return `Field ${field} tidak dikenali`;
    }
  }

  if (parsial && Object.keys(body).length === 0) {
    return "Tidak ada data yang diperbarui";
  }

  if (body.nama !== undefined) {
    if (typeof body.nama !== "string" || !body.nama.trim()) {
      return "Nama properti tidak boleh kosong";
    }
  }

  for (const field of ["id_tipe_properti", "id_lokasi", "id_agen"]) {
    const value = body[field];

    if (value !== undefined && value !== null && value !== "") {
      if (!Number.isInteger(Number(value)) || Number(value) <= 0) {
        return `${field} harus berupa angka positif`;
      }
    }
  }

  for (const field of ["harga_jual", "harga_sewa"]) {
    const value = body[field];

    if (value !== undefined && value !== null && value !== "") {
      if (!Number.isFinite(Number(value)) || Number(value) < 0) {
        return `${field} harus berupa angka tidak negatif`;
      }
    }
  }

  for (const field of [
    "luas_tanah",
    "luas_bangunan",
    "kamar_tidur",
    "kamar_mandi",
  ]) {
    const value = body[field];

    if (value !== undefined && value !== null && value !== "") {
      if (!Number.isInteger(Number(value)) || Number(value) < 0) {
        return `${field} harus berupa bilangan bulat tidak negatif`;
      }
    }
  }

  for (const field of ["dijual", "disewakan"]) {
    if (body[field] !== undefined && typeof body[field] !== "boolean") {
      return `${field} harus berupa boolean`;
    }
  }

  for (const field of [
    "tipe_detail",
    "alamat",
    "deskripsi",
    "fasilitas",
  ]) {
    const value = body[field];

    if (value !== undefined && value !== null && typeof value !== "string") {
      return `${field} harus berupa teks`;
    }
  }

  if (body.foto !== undefined) {
    if (
      !Array.isArray(body.foto) ||
      body.foto.some(
        (url) => typeof url !== "string" || !url.trim()
      )
    ) {
      return "Foto harus berupa array tautan yang valid";
    }
  }

  return null;
}

function nilaiProperti(field, value) {
  if (
    ["id_tipe_properti", "id_lokasi", "id_agen"].includes(field)
  ) {
    return value === "" ? null : Number(value);
  }

  if (
    [
      "harga_jual",
      "harga_sewa",
      "luas_tanah",
      "luas_bangunan",
      "kamar_tidur",
      "kamar_mandi",
    ].includes(field)
  ) {
    return value === "" ? null : value;
  }

  if (field === "nama") {
    return value.trim();
  }

  return value;
}

export const getAllProperti = async (req, res) => {
  try {
    const query = `
      ${QUERY_PROPERTI}
      WHERE p.aktif = TRUE
      ORDER BY p.id_properti ASC
    `;

    const result = await pool.query(query);

    return res.status(200).json({
      success: true,
      message: "Data properti berhasil diambil",
      data: result.rows,
    });
  } catch (error) {
    console.error("Gagal mengambil properti:", error.message);
    return responsError(res, 500, "Gagal mengambil data properti");
  }
};

export const getDetailProperti = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validasiId(id)) {
      return responsError(res, 400, "ID properti tidak valid");
    }

    const result = await pool.query(
      `${QUERY_PROPERTI} WHERE p.id_properti = $1 AND p.aktif = TRUE`,
      [id]
    );

    if (result.rows.length === 0) {
      return responsError(res, 404, "Properti tidak ditemukan");
    }

    return res.status(200).json({
      success: true,
      message: "Detail properti berhasil diambil",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Gagal mengambil detail properti:", error.message);
    return responsError(res, 500, "Gagal mengambil detail properti");
  }
};

export const getFotoProperti = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validasiId(id)) {
      return responsError(res, 400, "ID properti tidak valid");
    }

    const properti = await pool.query(
      "SELECT id_properti FROM properti WHERE id_properti = $1 AND aktif = TRUE",
      [id]
    );

    if (properti.rows.length === 0) {
      return responsError(res, 404, "Properti tidak ditemukan");
    }

    const result = await pool.query(
      `SELECT id_foto_properti, id_properti, tautan
       FROM foto_properti
       WHERE id_properti = $1
       ORDER BY id_foto_properti ASC`,
      [id]
    );

    return res.status(200).json({
      success: true,
      message: "Foto properti berhasil diambil",
      data: result.rows,
    });
  } catch (error) {
    console.error("Gagal mengambil foto properti:", error.message);
    return responsError(res, 500, "Gagal mengambil foto properti");
  }
};

export const getTipeProperti = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id_tipe_properti, nama_tipe FROM tipe_properti ORDER BY id_tipe_properti ASC"
    );

    return res.status(200).json({
      success: true,
      message: "Data tipe properti berhasil diambil",
      data: result.rows,
    });
  } catch (error) {
    console.error("Gagal mengambil tipe properti:", error.message);
    return responsError(res, 500, "Gagal mengambil data tipe properti");
  }
};

export const getLokasi = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id_lokasi, kota, provinsi FROM lokasi ORDER BY id_lokasi ASC"
    );

    return res.status(200).json({
      success: true,
      message: "Data lokasi berhasil diambil",
      data: result.rows,
    });
  } catch (error) {
    console.error("Gagal mengambil lokasi:", error.message);
    return responsError(res, 500, "Gagal mengambil data lokasi");
  }
};

export const tambahProperti = async (req, res) => {
  const errorValidasi = validasiProperti(req.body);

  if (errorValidasi) {
    return responsError(res, 400, errorValidasi);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const field = Object.keys(KOLOM_PROPERTI).filter(
      (key) => req.body[key] !== undefined
    );

    const kolom = field.map((key) => KOLOM_PROPERTI[key]);
    const nilai = field.map((key) => nilaiProperti(key, req.body[key]));

    kolom.push("aktif");
    nilai.push(true);

    const placeholder = nilai.map((_, index) => `$${index + 1}`);

    const result = await client.query(
      `INSERT INTO properti (${kolom.join(", ")})
       VALUES (${placeholder.join(", ")})
       RETURNING id_properti`,
      nilai
    );

    const id = result.rows[0].id_properti;

    for (const tautan of req.body.foto || []) {
      await client.query(
        "INSERT INTO foto_properti (id_properti, tautan) VALUES ($1, $2)",
        [id, tautan.trim()]
      );
    }

    const properti = await client.query(
      `${QUERY_PROPERTI} WHERE p.id_properti = $1`,
      [id]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Properti berhasil ditambahkan",
      data: {
        ...properti.rows[0],
        foto: req.body.foto || [],
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Gagal menambahkan properti:", error.message);

    if (error.code === "23503") {
      return responsError(res, 400, "Tipe, lokasi, atau agen tidak ditemukan");
    }

    return responsError(res, 500, "Gagal menambahkan properti");
  } finally {
    client.release();
  }
};

export const editProperti = async (req, res) => {
  const { id } = req.params;

  if (!validasiId(id)) {
    return responsError(res, 400, "ID properti tidak valid");
  }

  const errorValidasi = validasiProperti(req.body, true);

  if (errorValidasi) {
    return responsError(res, 400, errorValidasi);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const cekProperti = await client.query(
      "SELECT id_properti FROM properti WHERE id_properti = $1 AND aktif = TRUE FOR UPDATE",
      [id]
    );

    if (cekProperti.rows.length === 0) {
      await client.query("ROLLBACK");
      return responsError(res, 404, "Properti tidak ditemukan");
    }

    const field = Object.keys(KOLOM_PROPERTI).filter(
      (key) => req.body[key] !== undefined
    );

    if (field.length > 0) {
      const nilai = field.map((key) => nilaiProperti(key, req.body[key]));

      const setKolom = field.map(
        (key, index) => `${KOLOM_PROPERTI[key]} = $${index + 1}`
      );

      await client.query(
        `UPDATE properti
         SET ${setKolom.join(", ")}
         WHERE id_properti = $${nilai.length + 1}`,
        [...nilai, id]
      );
    }

    if (req.body.foto !== undefined) {
      await client.query(
        "DELETE FROM foto_properti WHERE id_properti = $1",
        [id]
      );

      for (const tautan of req.body.foto) {
        await client.query(
          "INSERT INTO foto_properti (id_properti, tautan) VALUES ($1, $2)",
          [id, tautan.trim()]
        );
      }
    }

    const properti = await client.query(
      `${QUERY_PROPERTI} WHERE p.id_properti = $1`,
      [id]
    );

    const foto = await client.query(
      "SELECT id_foto_properti, tautan FROM foto_properti WHERE id_properti = $1 ORDER BY id_foto_properti ASC",
      [id]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Properti berhasil diperbarui",
      data: {
        ...properti.rows[0],
        foto: foto.rows,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Gagal mengedit properti:", error.message);

    if (error.code === "23503") {
      return responsError(res, 400, "Tipe, lokasi, atau agen tidak ditemukan");
    }

    return responsError(res, 500, "Gagal memperbarui properti");
  } finally {
    client.release();
  }
};

export const hapusProperti = async (req, res) => {
  const { id } = req.params;

  if (!validasiId(id)) {
    return responsError(res, 400, "ID properti tidak valid");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const properti = await client.query(
      "SELECT id_properti FROM properti WHERE id_properti = $1 AND aktif = TRUE FOR UPDATE",
      [id]
    );

    if (properti.rows.length === 0) {
      await client.query("ROLLBACK");
      return responsError(res, 404, "Properti tidak ditemukan");
    }

    const transaksi = await client.query(
      `SELECT id_transaksi
       FROM transaksi
       WHERE id_properti = $1
       AND status = ANY($2)
       LIMIT 1`,
      [id, STATUS_TRANSAKSI_AKTIF]
    );

    if (transaksi.rows.length > 0) {
      await client.query("ROLLBACK");

      return responsError(
        res,
        409,
        "Properti tidak dapat dinonaktifkan karena masih memiliki transaksi aktif"
      );
    }

    await client.query(
      "UPDATE properti SET aktif = FALSE WHERE id_properti = $1",
      [id]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Properti berhasil dinonaktifkan",
      data: {
        id_properti: Number(id),
        aktif: false,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Gagal menonaktifkan properti:", error.message);
    return responsError(res, 500, "Gagal menonaktifkan properti");
  } finally {
    client.release();
  }
};
