import { Router } from "express";
import pool from "../config/database.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id_bank, nama_bank
      FROM bank
      WHERE status_aktif = TRUE
      ORDER BY nama_bank ASC
    `);

    res.status(200).json({
      success: true,
      message: "Data bank aktif berhasil diambil",
      data: result.rows,
    });
  } catch (error) {
    console.error("Gagal mengambil data bank:", error.message);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil data bank",
    });
  }
});

export default router;
