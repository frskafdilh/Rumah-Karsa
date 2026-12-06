import * as pembayaranService from "../services/pembayaran.service.js";

const handleError = (res, err) => {
    res.status(err.status || 500).json({ success: false, message: err.message });
};

export const buatPembayaranCtrl = async (req, res) => {
    try {
        const data = await pembayaranService.buatPembayaran(req.body, req.pengguna);
        res.status(201).json({ success: true, message: "Pembayaran dibuat", data });
    } catch (err) {
        handleError(res, err);
    }
};

export const unggahBuktiCtrl = async (req, res) => {
    try {
        const data = await pembayaranService.unggahBukti(req.params.id, req.body, req.pengguna);
        res.status(200).json({ success: true, message: "Bukti diunggah", data });
    } catch (err) {
        handleError(res, err);
    }
};

export const verifikasiPembayaranCtrl = async (req, res) => {
    try {
        const idPetugas = req.pengguna?.id_pengguna;
        if (!idPetugas) {
            return res.status(401).json({ success: false, message: "ID pengguna tidak ditemukan di token" });
        }
        const data = await pembayaranService.verifikasiPembayaran(req.params.id, req.body, idPetugas);
        res.status(200).json({ success: true, message: "Pembayaran diverifikasi", data });
    } catch (err) {
        handleError(res, err);
    }
};

export const getRiwayatCtrl = async (req, res) => {
    try {
        const data = await pembayaranService.getRiwayatPembayaran(req.params.id_transaksi, req.pengguna);
        res.status(200).json({ success: true, data });
    } catch (err) {
        handleError(res, err);
    }
};

export const getMenungguVerifikasiCtrl = async (req, res) => {
    try {
        const data = await pembayaranService.getPembayaranMenungguVerifikasi();
        res.status(200).json({ success: true, data });
    } catch (err) {
        handleError(res, err);
    }
};