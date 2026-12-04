import { Router } from "express";
import { buatTransaksi, perbaruiStatus } from "../controllers/transaksi.controller.js";
import { authSementara } from "../middleware/authSementara.js";

const router = Router();

// POST /api/transaksi
router.post("/", authSementara, buatTransaksi);

// PATCH /api/transaksi/:id/status
router.patch("/:id/status", authSementara, perbaruiStatus);

export default router;