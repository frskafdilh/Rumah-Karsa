import { Router } from 'express';
import { 
    buatPembayaran, 
    unggahBukti, 
    verifikasiPembayaran, 
    getRiwayatPembayaran,
    getPembayaranMenungguVerifikasi
} from '../controllers/pembayaran.controller.js';

const router = Router();

router.post('/', buatPembayaran);
router.patch('/:id/bukti', unggahBukti);
router.patch('/:id/verifikasi', verifikasiPembayaran);
router.get('/transaksi/:id_transaksi', getRiwayatPembayaran);
router.get('/menunggu-verifikasi', getPembayaranMenungguVerifikasi);

export default router;