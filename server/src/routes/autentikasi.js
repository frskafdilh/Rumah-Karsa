import { Router } from "express";
import { daftar, masuk, keluar } from "../controllers/autentikasiController.js";

const router = Router();

router.post("/daftar", daftar);
router.post("/masuk", masuk);
router.post("/keluar", keluar);

export default router;