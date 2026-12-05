import express from "express";
import cors from "cors";
import pool from "./config/database.js";

import autentikasiRoutes from "./routes/autentikasi.js";
import transaksiRoutes from "./routes/transaksi.routes.js";
import pembayaranRoutes from "./routes/pembayaran.routes.js";
import kunjunganRoutes from "./routes/kunjunganRoutes.js";
import propertiRoutes from "./routes/propertiRoutes.js";
import referensiRoutes from "./routes/referensiRoutes.js";
import bankRoutes from "./routes/bank.routes.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS waktu");

    res.status(200).json({
      success: true,
      message: "Server dan database aktif",
      data: {
        waktu: result.rows[0].waktu,
      },
    });
  } catch (error) {
    console.error("Health check gagal:", error.message);

    res.status(500).json({
      success: false,
      message: "Database tidak terhubung",
    });
  }
});

app.use("/api", autentikasiRoutes);
app.use("/api/transaksi", transaksiRoutes);
app.use("/api/pembayaran", pembayaranRoutes);
app.use("/api/kunjungan", kunjunganRoutes);
app.use("/api/properti", propertiRoutes);
app.use("/api", referensiRoutes);
app.use("/api/bank", bankRoutes);

export default app;