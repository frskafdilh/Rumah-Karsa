import * as pembayaranService from '../services/pembayaran.service.js';

export const buatPembayaran = async (req, res) => {
    try {
        const data = await pembayaranService.buatPembayaran(req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const unggahBukti = async (req, res) => {
    try {
        const data = await pembayaranService.unggahBukti(req.params.id, req.body);
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const verifikasiPembayaran = async (req, res) => {
    try {
        const data = await pembayaranService.verifikasiPembayaran(req.params.id, req.body);
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const getRiwayatPembayaran = async (req, res) => {
    try {
        const data = await pembayaranService.getRiwayatPembayaran(req.params.id_transaksi);
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const getPembayaranMenungguVerifikasi = async (req, res) => {
    try {
        const data = await pembayaranService.getPembayaranMenungguVerifikasi();
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};