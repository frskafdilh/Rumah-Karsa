import pool from "../config/database.js";
import { perbaruiStatusTransaksi } from "./transaksi.service.js";

function galat(status, pesan) {
    return Object.assign(new Error(pesan), { status });
}

export const buatPembayaran = async (body) => {
    const { id_transaksi, jenis, metode, nominal, batas_bayar } = body;

    if (!id_transaksi || !jenis || !metode || !nominal || !batas_bayar) {
        throw galat(400, "Field wajib tidak boleh kosong");
    }

    const jenisValid = ["PEMBAYARAN_PENUH", "DP", "PELUNASAN", "PENCAIRAN_KPR"];
    if (!jenisValid.includes(jenis)) {
        throw galat(400, `Jenis pembayaran harus salah satu dari: ${jenisValid.join(", ")}`);
    }

    const metodeValid = ["transfer_bank", "tunai"];
    if (!metodeValid.includes(metode)) {
        throw galat(400, `Metode harus salah satu dari: ${metodeValid.join(", ")}`);
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const resTrx = await client.query(
            "SELECT id_transaksi, total_nilai, status FROM transaksi WHERE id_transaksi = $1 FOR UPDATE",
            [id_transaksi]
        );

        if (resTrx.rowCount === 0) {
            throw galat(404, "Transaksi tidak ditemukan");
        }

        const trx = resTrx.rows[0];

        if (trx.status === 'dibatalkan' || trx.status === 'lunas') {
            throw galat(400, `Tidak dapat membuat pembayaran karena transaksi sudah ${trx.status}`);
        }

        if (nominal > trx.total_nilai) {
            throw galat(400, "Nominal melebihi total nilai transaksi");
        }

        const res = await client.query(
            `INSERT INTO pembayaran 
                (id_transaksi, jenis, metode, nominal, status, batas_bayar, dibuat_pada)
            VALUES ($1, $2, $3, $4, 'tertunda', $5, NOW())
            RETURNING *`,
            [id_transaksi, jenis, metode, nominal, batas_bayar]
        );

        await client.query("COMMIT");
        return res.rows[0];
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

export const unggahBukti = async (id, body) => {
    const { bukti_tautan } = body;

    if (!bukti_tautan) {
        throw galat(400, "Link bukti transfer wajib diisi");
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const cekPay = await client.query(
            `SELECT p.id_pembayaran, p.status AS status_pembayaran, 
                    t.status AS status_transaksi
                FROM pembayaran p
                JOIN transaksi t ON p.id_transaksi = t.id_transaksi
                WHERE p.id_pembayaran = $1 FOR UPDATE`,
            [id]
        );

        if (cekPay.rowCount === 0) {
            throw galat(404, "Pembayaran tidak ditemukan");
        }

        const dataPay = cekPay.rows[0];

        if (dataPay.status_transaksi === 'dibatalkan' || dataPay.status_transaksi === 'lunas') {
            throw galat(400, `Tidak dapat upload bukti karena transaksi sudah ${dataPay.status_transaksi}`);
        }

        if (dataPay.status_pembayaran !== 'tertunda') {
            throw galat(409, `Pembayaran dengan status '${dataPay.status_pembayaran}' tidak bisa diunggah buktinya`);
        }

        const res = await client.query(
            `UPDATE pembayaran 
            SET bukti_tautan = $1, status = 'menunggu_verifikasi'
            WHERE id_pembayaran = $2
            RETURNING *`,
            [bukti_tautan, id]
        );

        await client.query("COMMIT");
        return res.rows[0];
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

export const verifikasiPembayaran = async (id, body) => {
    const { status, no_kuitansi, diverifikasi_oleh } = body;

    if (!["berhasil", "gagal"].includes(status)) {
        throw galat(400, "Status verifikasi hanya boleh 'berhasil' atau 'gagal'");
    }

    if (!diverifikasi_oleh) {
        throw galat(400, "diverifikasi_oleh wajib diisi (ID admin/agen)");
    }

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const resPay = await client.query(
            "SELECT id_pembayaran, id_transaksi, jenis, metode, status FROM pembayaran WHERE id_pembayaran = $1 FOR UPDATE",
            [id]
        );

        if (resPay.rowCount === 0) {
            throw galat(404, "Pembayaran tidak ditemukan");
        }

        const pembayaran = resPay.rows[0];

        const cekTrx = await client.query(
            "SELECT status FROM transaksi WHERE id_transaksi = $1",
            [pembayaran.id_transaksi]
        );
        const trxStatus = cekTrx.rows[0]?.status;

        if (trxStatus === 'dibatalkan' || trxStatus === 'lunas') {
            throw galat(400, `Tidak dapat memverifikasi karena transaksi sudah ${trxStatus}`);
        }

        if (pembayaran.status !== "menunggu_verifikasi" && pembayaran.status !== "tertunda") {
            throw galat(409, `Pembayaran dengan status '${pembayaran.status}' tidak bisa diverifikasi`);
        }

        if (pembayaran.metode === "tunai" && status === "berhasil" && !no_kuitansi) {
            throw galat(400, "Pembayaran tunai wajib memiliki nomor kuitansi");
        }

        const updateData = {
            status,
            diverifikasi_oleh,
            diverifikasi_pada: new Date().toISOString(),
        };

        if (status === "berhasil") {
            updateData.tanggal_bayar = new Date().toISOString();
            if (no_kuitansi) {
                updateData.no_kuitansi = no_kuitansi;
            }
        }

        const res = await client.query(
            `UPDATE pembayaran 
            SET status = $1, 
                diverifikasi_oleh = $2, 
                diverifikasi_pada = $3,
                tanggal_bayar = $4,
                no_kuitansi = $5
            WHERE id_pembayaran = $6
            RETURNING *`,
            [
                updateData.status,
                updateData.diverifikasi_oleh,
                updateData.diverifikasi_pada,
                updateData.tanggal_bayar || null,
                updateData.no_kuitansi || null,
                id,
            ]
        );

        const data = res.rows[0];

        if (status === "berhasil") {
            let statusTransaksiBaru = null;

            if (pembayaran.jenis === "DP") {
                statusTransaksiBaru = "dp_dibayar";
            } else if (
                ["PEMBAYARAN_PENUH", "PELUNASAN", "PENCAIRAN_KPR"].includes(pembayaran.jenis)
            ) {
                statusTransaksiBaru = "lunas";
            }

            if (statusTransaksiBaru) {
                await perbaruiStatusTransaksi(
                    pembayaran.id_transaksi,
                    statusTransaksiBaru,
                    diverifikasi_oleh
                );
            }
        }

        await client.query("COMMIT");
        return data;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

export const getRiwayatPembayaran = async (id_transaksi) => {
    const res = await pool.query(
        `SELECT * FROM pembayaran 
        WHERE id_transaksi = $1 
        ORDER BY dibuat_pada DESC`,
        [id_transaksi]
    );
    return res.rows;
};

export const getPembayaranMenungguVerifikasi = async () => {
    const res = await pool.query(
        `SELECT p.*, t.kode AS kode_transaksi, t.total_nilai AS total_transaksi
        FROM pembayaran p
        JOIN transaksi t ON p.id_transaksi = t.id_transaksi
        WHERE p.status = 'menunggu_verifikasi'
        ORDER BY p.dibuat_pada DESC`
    );
    return res.rows;
};