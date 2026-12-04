import { Router } from "express";
import * as kunjunganController from "../controllers/kunjunganController.js";

const router = Router();

router.post("/", kunjunganController.buatKunjungan);
router.get("/", kunjunganController.daftarKunjungan);
router.get("/:id", kunjunganController.detailKunjungan);
router.patch("/:id/status", kunjunganController.ubahStatusKunjungan);

export default router;