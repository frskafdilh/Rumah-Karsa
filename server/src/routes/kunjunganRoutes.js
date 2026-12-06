
import { Router } from "express";
import * as kunjunganController from "../controllers/kunjunganController.js";
import {
  wajibMasuk,
  wajibPeran,
} from "../middleware/otentikasi.js";

const router = Router();

// Semua endpoint kunjungan wajib login.
router.use(wajibMasuk);

// Mengajukan kunjungan.
router.post("/", kunjunganController.buatKunjungan);

// Melihat daftar kunjungan.
// Admin melihat semua, pengguna melihat miliknya sendiri.
router.get("/", kunjunganController.daftarKunjungan);

// Melihat detail kunjungan dengan pemeriksaan kepemilikan.
router.get("/:id", kunjunganController.detailKunjungan);

// Hanya admin yang boleh mengubah status.
router.patch(
  "/:id/status",
  wajibPeran("admin"),
  kunjunganController.ubahStatusKunjungan
);

export default router;