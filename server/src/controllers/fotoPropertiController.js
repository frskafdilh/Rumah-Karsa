import { randomUUID } from "node:crypto";
import pool from "../config/database.js";
import supabase from "../config/supabase.js";

export const uploadFotoProperti = async (req, res) => {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "ID properti tidak valid",
    });
  }

  let client;
  let transaksiDimulai = false;
  let pathFoto = null;

  try {
    const properti = await pool.query(
      "SELECT id_properti FROM properti WHERE id_properti = $1 AND aktif = TRUE",
      [id]
    );

    if (properti.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Properti tidak ditemukan",
      });
    }

    const namaFile = `${randomUUID()}.jpg`;
    pathFoto = `${id}/${namaFile}`;

    const { error: uploadError } = await supabase.storage
      .from("foto-properti")
      .upload(pathFoto, req.file.buffer, {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from("foto-properti")
      .getPublicUrl(pathFoto);

    client = await pool.connect();

    await client.query("BEGIN");
    transaksiDimulai = true;

    await client.query(
      "DELETE FROM foto_properti WHERE id_properti = $1",
      [id]
    );

    const result = await client.query(
      `INSERT INTO foto_properti (id_properti, tautan)
       VALUES ($1, $2)
       RETURNING id_foto_properti, id_properti, tautan`,
      [id, data.publicUrl]
    );

    await client.query("COMMIT");
    transaksiDimulai = false;

    return res.status(201).json({
      success: true,
      message: "Foto utama properti berhasil diperbarui",
      data: result.rows[0],
    });
  } catch (error) {
    if (transaksiDimulai && client) {
      await client.query("ROLLBACK");
    }

    if (pathFoto) {
      await supabase.storage
        .from("foto-properti")
        .remove([pathFoto]);
    }

    console.error("Gagal mengunggah foto properti:", error.message);

    return res.status(500).json({
      success: false,
      message: "Gagal mengunggah foto properti",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
};
