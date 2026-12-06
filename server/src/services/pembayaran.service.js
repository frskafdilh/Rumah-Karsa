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
    if (!jenisValid.includes(jenis)) throw galat(400, `Jenis tidak valid`);

    const metodeValid = ["transfer_bank", "tunai"];
    if (!metodeValid.includes(metode)) throw galat(400, `Metode tidak valid`);

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const resTrx = await client.query(
            "SELECT id_transaksi, total_nilai, status FROM transaksi WHERE id_transaksi = $1 FOR UPDATE",
            [id_transaksi]
        );
        if (resTrx.rowCount === 0) throw galat(404, "Transaksi tidak ditemukan");
        const trx = resTrx.rows[0];

        if (trx.status === 'dibatalkan' || trx.status === 'lunas') {
            throw galat(400, `Transaksi sudah ${trx.status}`);
        }

        const resAkumulasi = await client.query(
            "SELECT COALESCE(SUM(nominal), 0) as total_sudah_dibayar FROM pembayaran WHERE id_transaksi = $1 AND status = 'berhasil'",
            [id_transaksi]
        );
        const totalSudahDibayar = parseFloat(resAkumulasi.rows[0].total_sudah_dibayar);

        if (totalSudahDibayar + nominal > trx.total_nilai) {
            throw galat(400, `Total pembayaran melebihi nilai transaksi`);
        }

        const res = await client.query(
            `INSERT INTO pembayaran (id_transaksi, jenis, metode, nominal, status, batas_bayar, dibuat_pada)
             VALUES ($1, $2, $3, $4, 'tertunda', $5, NOW()) RETURNING *`,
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
    if (!bukti_tautan) throw galat(400, "Link bukti wajib diisi");

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const cekPay = await client.query(
            `SELECT p.status AS status_pembayaran, t.status AS status_transaksi
             FROM pembayaran p
             JOIN transaksi t ON p.id_transaksi = t.id_transaksi
             WHERE p.id_pembayaran = $1 FOR UPDATE`,
            [id]
        );

        if (cekPay.rowCount === 0) throw galat(404, "Pembayaran tidak ditemukan");

        const dataPay = cekPay.rows[0];

        if (dataPay.status_transaksi === 'dibatalkan' || dataPay.status_transaksi === 'lunas') {
            throw galat(400, `Tidak dapat upload bukti karena transaksi sudah ${dataPay.status_transaksi}`);
        }

        if (dataPay.status_pembayaran !== 'tertunda') {
            throw galat(409, `Pembayaran dengan status '${dataPay.status_pembayaran}' tidak bisa diunggah buktinya`);
        }

        const res = await client.query(
            `UPDATE pembayaran SET bukti_tautan = $1, status = 'menunggu_verifikasi'
             WHERE id_pembayaran = $2 RETURNING *`,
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

export const verifikasiPembayaran = async (id, body, userIdDariToken) => {
    const { status, no_kuitansi } = body;
    const diverifikasi_oleh = userIdDariToken;

    if (!["berhasil", "gagal"].includes(status)) throw galat(400, "Status verifikasi tidak valid");
    if (!diverifikasi_oleh) throw galat(400, "ID verifikator tidak ditemukan");

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const resPay = await client.query(
            "SELECT id_pembayaran, id_transaksi, jenis, metode, status FROM pembayaran WHERE id_pembayaran = $1 FOR UPDATE",
            [id]
        );
        if (resPay.rowCount === 0) throw galat(404, "Pembayaran tidak ditemukan");
        const pembayaran = resPay.rows[0];

        if (pembayaran.status !== "menunggu_verifikasi" && pembayaran.status !== "tertunda") {
            throw galat(409, `Pembayaran status '${pembayaran.status}' tidak bisa diverifikasi`);
        }

        if (pembayaran.metode === "tunai" && status === "berhasil" && !no_kuitansi) {
            throw galat(400, "Pembayaran tunai wajib ada kuitansi");
        }

        const updateData = {
            status,
            diverifikasi_oleh,
            diverifikasi_pada: new Date().toISOString(),
            tanggal_bayar: status === "berhasil" ? new Date().toISOString() : null,
            no_kuitansi: status === "berhasil" ? (no_kuitansi || null) : null
        };

        await client.query(
            `UPDATE pembayaran SET status = $1, diverifikasi_oleh = $2, diverifikasi_pada = $3, 
                tanggal_bayar = $4, no_kuitansi = $5 WHERE id_pembayaran = $6`,
            [updateData.status, updateData.diverifikasi_oleh, updateData.diverifikasi_pada, 
                updateData.tanggal_bayar, updateData.no_kuitansi, id]
        );

        if (status === "berhasil") {
            const cekTotal = await client.query(
                "SELECT COALESCE(SUM(nominal), 0) as total_berhasil FROM pembayaran WHERE id_transaksi = $1 AND status = 'berhasil'",
                [pembayaran.id_transaksi]
            );
            const totalBerhasil = parseFloat(cekTotal.rows[0].total_berhasil);

            const trxData = await client.query(
                "SELECT total_nilai, jenis_pelunasan FROM transaksi WHERE id_transaksi = $1",
                [pembayaran.id_transaksi]
            );
            const totalNilai = parseFloat(trxData.rows[0].total_nilai);
            const jenisPelunasan = trxData.rows[0].jenis_pelunasan;

            let statusTransaksiBaru = null;

            if (totalBerhasil >= totalNilai) {
                statusTransaksiBaru = 'lunas';
            } 
            else if (pembayaran.jenis === 'DP') {
                statusTransaksiBaru = jenisPelunasan === 'kpr' ? 'menunggu_kpr' : 'menunggu_pelunasan';
            }

            if (statusTransaksiBaru) {
                await perbaruiStatusTransaksi(pembayaran.id_transaksi, statusTransaksiBaru, diverifikasi_oleh, null, client);
            }
        }

        await client.query("COMMIT");
        return { ...pembayaran, ...updateData };
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

export const getRiwayatPembayaran = async (id_transaksi) => {
    const res = await pool.query("SELECT * FROM pembayaran WHERE id_transaksi = $1 ORDER BY dibuat_pada DESC", [id_transaksi]);
    return res.rows;
};

export const getPembayaranMenungguVerifikasi = async () => {
    const res = await pool.query(
        `SELECT p.*, t.kode AS kode_transaksi, t.total_nilai AS total_transaksi
        FROM pembayaran p JOIN transaksi t ON p.id_transaksi = t.id_transaksi
        WHERE p.status = 'menunggu_verifikasi' ORDER BY p.dibuat_pada DESC`
    );
    return res.rows;
};