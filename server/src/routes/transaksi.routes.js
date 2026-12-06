import { Router } from "express";
import { buatTransaksi, perbaruiStatus, daftarTransaksi } from "../controllers/transaksi.controller.js";
import { wajibMasuk, wajibPeran } from "../middleware/otentikasi.js";

const router = Router();

// POST /api/transaksi : pengguna yang sudah login
router.post("/", wajibMasuk, buatTransaksi);

// GET /api/transaksi : hanya admin atau agen
router.get("/", wajibMasuk, wajibPeran("admin", "agen"), daftarTransaksi);

// PATCH /api/transaksi/:id/status : hanya admin atau agen
router.patch("/:id/status", wajibMasuk, wajibPeran("admin", "agen"), perbaruiStatus);

export default router;