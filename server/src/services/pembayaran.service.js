import pool from "../config/database.js";
import { perbaruiStatusTransaksi } from "./transaksi.service.js";

const galat = (status, pesan) => Object.assign(new Error(pesan), { status });

const STATUS_UNTUK_JENIS = {
    PEMBAYARAN_PENUH: "menunggu_pembayaran",
    DP: "menunggu_dp",
    PELUNASAN: "menunggu_pelunasan",
    PENCAIRAN_KPR: "kpr_disetujui",
};

const adalahStaf = (pengguna) => ["admin", "agen"].includes(pengguna?.peran);
const bukanPemilik = (pengguna, idPemilik) =>
    !adalahStaf(pengguna) && Number(idPemilik) !== Number(pengguna?.id_pengguna);

export const buatPembayaran = async (body, pengguna) => {
    const { id_transaksi, jenis, metode, batas_bayar } = body;
    const nominal = Number(body.nominal);

    if (!id_transaksi || !jenis || !metode || !batas_bayar) {
        throw galat(400, "Field wajib tidak boleh kosong");
    }
    if (!Number.isFinite(nominal) || nominal <= 0) {
        throw galat(400, "Nominal harus berupa angka lebih dari 0");
    }
    if (!Object.hasOwn(STATUS_UNTUK_JENIS, jenis)) throw galat(400, "Jenis tidak valid");
    if (!["transfer_bank", "tunai"].includes(metode)) throw galat(400, "Metode tidak valid");

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const resTrx = await client.query(
            `SELECT id_transaksi, id_pengguna, total_nilai, status, dp_persen
             FROM transaksi WHERE id_transaksi = $1 FOR UPDATE`,
            [id_transaksi]
        );
        if (resTrx.rowCount === 0) throw galat(404, "Transaksi tidak ditemukan");
        const trx = resTrx.rows[0];

        if (bukanPemilik(pengguna, trx.id_pengguna)) {
            throw galat(403, "Anda tidak berhak atas transaksi ini");
        }
        if (trx.status !== STATUS_UNTUK_JENIS[jenis]) {
            throw galat(409, `Pembayaran ${jenis} tidak bisa dibuat saat status transaksi '${trx.status}'`);
        }

        const resPending = await client.query(
            `SELECT 1 FROM pembayaran
             WHERE id_transaksi = $1 AND status IN ('tertunda','menunggu_verifikasi') LIMIT 1`,
            [id_transaksi]
        );
        if (resPending.rowCount > 0) {
            throw galat(409, "Masih ada pembayaran yang belum selesai untuk transaksi ini");
        }

        const resAkumulasi = await client.query(
            `SELECT COALESCE(SUM(nominal), 0) AS terbayar
             FROM pembayaran WHERE id_transaksi = $1 AND status = 'berhasil'`,
            [id_transaksi]
        );
        const total = Number(trx.total_nilai);
        const sisa = total - Number(resAkumulasi.rows[0].terbayar);

        const nominalSeharusnya = {
            PEMBAYARAN_PENUH: total,
            DP: Math.round((total * Number(trx.dp_persen)) / 100),
            PELUNASAN: sisa,
            PENCAIRAN_KPR: sisa,
        }[jenis];

        if (Math.round(nominal) !== nominalSeharusnya) {
            throw galat(400, `Nominal ${jenis} harus ${nominalSeharusnya}`);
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

export const unggahBukti = async (id, body, pengguna) => {
    const { bukti_tautan } = body;
    if (!bukti_tautan) throw galat(400, "Link bukti wajib diisi");

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const cekPay = await client.query(
            `SELECT p.status AS status_pembayaran, t.status AS status_transaksi, t.id_pengguna
             FROM pembayaran p
             JOIN transaksi t ON p.id_transaksi = t.id_transaksi
             WHERE p.id_pembayaran = $1
             FOR UPDATE OF p`,
            [id]
        );
        if (cekPay.rowCount === 0) throw galat(404, "Pembayaran tidak ditemukan");
        const dataPay = cekPay.rows[0];

        if (bukanPemilik(pengguna, dataPay.id_pengguna)) {
            throw galat(403, "Anda tidak berhak atas pembayaran ini");
        }
        if (["dibatalkan", "lunas"].includes(dataPay.status_transaksi)) {
            throw galat(400, `Tidak dapat upload bukti karena transaksi sudah ${dataPay.status_transaksi}`);
        }
        if (dataPay.status_pembayaran !== "tertunda") {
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

export const verifikasiPembayaran = async (id, body, idPetugas) => {
    const { status, no_kuitansi } = body;

    if (!["berhasil", "gagal"].includes(status)) throw galat(400, "Status verifikasi tidak valid");
    if (!idPetugas) throw galat(400, "ID verifikator tidak ditemukan");

    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const cari = await client.query(
            "SELECT id_transaksi FROM pembayaran WHERE id_pembayaran = $1",
            [id]
        );
        if (cari.rowCount === 0) throw galat(404, "Pembayaran tidak ditemukan");
        const idTransaksi = cari.rows[0].id_transaksi;

        const resTrx = await client.query(
            `SELECT id_transaksi, total_nilai, jenis_pelunasan, status
             FROM transaksi WHERE id_transaksi = $1 FOR UPDATE`,
            [idTransaksi]
        );
        const trx = resTrx.rows[0];
        if (["dibatalkan", "lunas"].includes(trx.status)) {
            throw galat(409, `Transaksi sudah ${trx.status}`);
        }

        const resPay = await client.query(
            `SELECT id_pembayaran, id_transaksi, jenis, metode, status
             FROM pembayaran WHERE id_pembayaran = $1 FOR UPDATE`,
            [id]
        );
        const pembayaran = resPay.rows[0];

        const boleh =
            pembayaran.status === "menunggu_verifikasi" ||
            (pembayaran.status === "tertunda" && pembayaran.metode === "tunai");
        if (!boleh) {
            throw galat(409, `Pembayaran status '${pembayaran.status}' tidak bisa diverifikasi`);
        }
        if (pembayaran.metode === "tunai" && status === "berhasil" && !no_kuitansi) {
            throw galat(400, "Pembayaran tunai wajib ada kuitansi");
        }

        const sekarang = new Date().toISOString();
        const updateData = {
            status,
            diverifikasi_oleh: idPetugas,
            diverifikasi_pada: sekarang,
            tanggal_bayar: status === "berhasil" ? sekarang : null,
            no_kuitansi: status === "berhasil" ? no_kuitansi || null : null,
        };

        await client.query(
            `UPDATE pembayaran SET status = $1, diverifikasi_oleh = $2, diverifikasi_pada = $3,
                tanggal_bayar = $4, no_kuitansi = $5 WHERE id_pembayaran = $6`,
            [
                updateData.status,
                updateData.diverifikasi_oleh,
                updateData.diverifikasi_pada,
                updateData.tanggal_bayar,
                updateData.no_kuitansi,
                id,
            ]
        );

        if (status === "berhasil") {
            const cekTotal = await client.query(
                `SELECT COALESCE(SUM(nominal), 0) AS total_berhasil
                 FROM pembayaran WHERE id_transaksi = $1 AND status = 'berhasil'`,
                [idTransaksi]
            );
            const totalBerhasil = Number(cekTotal.rows[0].total_berhasil);

            if (totalBerhasil >= Number(trx.total_nilai)) {
                await perbaruiStatusTransaksi(idTransaksi, "lunas", idPetugas, null, client);
            } else if (pembayaran.jenis === "DP") {
                await perbaruiStatusTransaksi(idTransaksi, "dp_dibayar", idPetugas, null, client);
                const berikutnya = trx.jenis_pelunasan === "kpr" ? "menunggu_kpr" : "menunggu_pelunasan";
                await perbaruiStatusTransaksi(idTransaksi, berikutnya, idPetugas, null, client);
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

export const getRiwayatPembayaran = async (id_transaksi, pengguna) => {
    const trx = await pool.query(
        "SELECT id_pengguna FROM transaksi WHERE id_transaksi = $1",
        [id_transaksi]
    );
    if (trx.rowCount === 0) throw galat(404, "Transaksi tidak ditemukan");
    if (bukanPemilik(pengguna, trx.rows[0].id_pengguna)) {
        throw galat(403, "Anda tidak berhak melihat riwayat ini");
    }
    const res = await pool.query(
        "SELECT * FROM pembayaran WHERE id_transaksi = $1 ORDER BY dibuat_pada DESC",
        [id_transaksi]
    );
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