import { Router } from "express";
import { 
    buatPembayaranCtrl, unggahBuktiCtrl, verifikasiPembayaranCtrl, 
    getRiwayatCtrl, getMenungguVerifikasiCtrl 
} from "../controllers/pembayaran.controller.js";
import { wajibMasuk, wajibPeran } from "../middleware/otentikasi.js";

const router = Router();

router.post("/", wajibMasuk, buatPembayaranCtrl);
router.patch("/:id/bukti", wajibMasuk, unggahBuktiCtrl);
router.get("/transaksi/:id_transaksi", wajibMasuk, getRiwayatCtrl);

router.patch("/:id/verifikasi", wajibMasuk, wajibPeran('admin', 'agen'), verifikasiPembayaranCtrl);
router.get("/menunggu-verifikasi", wajibMasuk, wajibPeran('admin', 'agen'), getMenungguVerifikasiCtrl);

export default router;