import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { gunakanOtentikasi } from "../services/KonteksOtentikasi.jsx";
import "../styles/Pembayaran.css";

const API_URL = "http://localhost:5000/api";

export default function Pembayaran() {
    const { id_transaksi } = useParams();
    const { token } = gunakanOtentikasi();
    const [transaksi, setTransaksi] = useState(null);
    const [riwayat, setRiwayat] = useState([]);
    const [buktiUrl, setBuktiUrl] = useState("");
    const [loading, setLoading] = useState(true);
    const [pesan, setPesan] = useState("");
    const [sedangKirim, setSedangKirim] = useState(false);

    useEffect(() => {
        document.body.style.backgroundColor = '#f5f1eb';
        return () => { document.body.style.backgroundColor = ''; };
    }, []);

    const ambilData = async () => {
        try {
            const dataLokal = JSON.parse(localStorage.getItem(`transaksi_${id_transaksi}`));
            if (dataLokal) setTransaksi(dataLokal);

            const res = await fetch(`${API_URL}/pembayaran/transaksi/${id_transaksi}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const json = await res.json();
            if (json.success) setRiwayat(json.data);
        } catch (err) {
            setPesan("Gagal memuat data pembayaran");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { ambilData(); }, [id_transaksi]);

    const formatRupiah = (angka) => {
        return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(angka);
    };

    const getJenisDanNominal = () => {
        if (!transaksi) return null;
        const total = Number(transaksi.total_nilai);
        const dpPersen = Number(transaksi.dp_persen) || 0;
        const terbayar = riwayat
            .filter(r => r.status === "berhasil")
            .reduce((sum, r) => sum + Number(r.nominal), 0);
        const sisa = total - terbayar;

        if (transaksi.status === "menunggu_pembayaran") {
            return { jenis: "PEMBAYARAN_PENUH", nominal: total, label: "Bayar Penuh" };
        }
        if (transaksi.status === "menunggu_dp") {
            const dp = Math.round((total * dpPersen) / 100);
            return { jenis: "DP", nominal: dp, label: `Bayar DP (${dpPersen}%)` };
        }
        if (transaksi.status === "menunggu_pelunasan") {
            return { jenis: "PELUNASAN", nominal: sisa, label: "Bayar Pelunasan" };
        }
        if (transaksi.status === "kpr_disetujui") {
            return { jenis: "PENCAIRAN_KPR", nominal: sisa, label: "Bayar Pencairan KPR" };
        }
        return null;
    };

    const pembayaranTertunda = riwayat.find(r => 
        r.status === "tertunda" || r.status === "menunggu_verifikasi"
    );

    const handleBuatPembayaran = async () => {
        const info = getJenisDanNominal();
        if (!info) return alert("Tidak bisa membuat pembayaran untuk status ini");
        setSedangKirim(true);
        try {
            const res = await fetch(`${API_URL}/pembayaran`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    id_transaksi: Number(id_transaksi),
                    jenis: info.jenis,
                    metode: "transfer_bank",
                    nominal: info.nominal,
                    batas_bayar: "2026-12-31T23:59:59"
                })
            });
            const json = await res.json();
            if (json.success) {
                alert("Pembayaran berhasil dibuat! Silakan unggah bukti transfer.");
                ambilData();
            } else {
                alert(json.message);
            }
        } catch (err) {
            alert("Gagal membuat pembayaran");
        } finally {
            setSedangKirim(false);
        }
    };

    const handleUnggahBukti = async (e) => {
        e.preventDefault();
        if (!buktiUrl) return alert("Masukkan URL bukti terlebih dahulu");
        if (!pembayaranTertunda) return alert("Tidak ada pembayaran yang menunggu bukti");

        try {
            const res = await fetch(`${API_URL}/pembayaran/${pembayaranTertunda.id_pembayaran}/bukti`, {
                method: "PATCH",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ bukti_tautan: buktiUrl })
            });
            const json = await res.json();
            if (json.success) {
                alert("Bukti berhasil diunggah! Menunggu verifikasi admin.");
                setBuktiUrl("");
                ambilData();
            } else {
                alert(json.message);
            }
        } catch (err) {
            alert("Gagal mengunggah bukti");
        }
    };

    if (loading) return <div className="pembayaran-container"><p>Memuat...</p></div>;

    if (!transaksi) {
        return (
            <div className="pembayaran-container">
                <h1>Data Transaksi Tidak Ditemukan</h1>
                <p>Silakan buat pemesanan terlebih dahulu.</p>
                <Link to="/" className="pemesanan-tombol">Kembali ke Beranda</Link>
            </div>
        );
    }

    const infoBayar = getJenisDanNominal();
    const total = Number(transaksi.total_nilai);
    const terbayar = riwayat
        .filter(r => r.status === "berhasil")
        .reduce((sum, r) => sum + Number(r.nominal), 0);
    const sisa = total - terbayar;

    return (
        <div className="pembayaran-container">
            <div className="pembayaran-banner">
                <h1 className="pembayaran-title">Pembayaran Transaksi</h1>
                <p className="pembayaran-subtitle">Kelola pembayaran, unggah bukti transfer, dan pantau status transaksi Anda.</p>
            </div>

            {pesan && <div className="pesan-info">{pesan}</div>}

            <div className="pembayaran-grid">
                <div className="pembayaran-card">
                    <h2>Ringkasan Transaksi</h2>
                    <div className="info-row"><span>Kode Transaksi</span><strong>{transaksi.kode}</strong></div>
                    <div className="info-row"><span>Total Nilai</span><strong className="harga-utama">{formatRupiah(total)}</strong></div>
                    <div className="info-row"><span>Sudah Terbayar</span><strong>{formatRupiah(terbayar)}</strong></div>
                    <div className="info-row"><span>Sisa Tagihan</span><strong>{formatRupiah(sisa)}</strong></div>
                    <div className="info-row"><span>Skema</span><strong>{transaksi.jenis_pelunasan} - {transaksi.skema_pembayaran || "-"}</strong></div>
                    <div className="info-row"><span>Status</span><span className={`status-badge status-${transaksi.status}`}>{transaksi.status?.replace(/_/g, ' ')}</span></div>
                </div>

                <div className="pembayaran-card">
                    <h2>Aksi Pembayaran</h2>
                    {transaksi.status === "lunas" ? (
                        <p className="status-lunas">✅ Transaksi ini sudah lunas. Tidak perlu pembayaran lagi.</p>
                    ) : pembayaranTertunda ? (
                        <div>
                            <p>Ada pembayaran <strong>{pembayaranTertunda.jenis}</strong> sebesar <strong>{formatRupiah(pembayaranTertunda.nominal)}</strong> yang menunggu bukti.</p>
                            <p>Status: <span className={`status-badge status-${pembayaranTertunda.status}`}>{pembayaranTertunda.status.replace(/_/g, ' ')}</span></p>
                            <form onSubmit={handleUnggahBukti} className="form-unggah">
                                <label htmlFor="bukti-url">URL Bukti Transfer</label>
                                <input 
                                    id="bukti-url"
                                    type="url" 
                                    placeholder="https://storage.supabase.co/..."
                                    value={buktiUrl}
                                    onChange={(e) => setBuktiUrl(e.target.value)}
                                    required
                                />
                                <button type="submit" className="btn-primary">Kirim Bukti</button>
                            </form>
                        </div>
                    ) : infoBayar ? (
                        <div>
                            <p>Anda perlu melakukan pembayaran <strong>{infoBayar.jenis}</strong> sebesar:</p>
                            <p className="harga-utama">{formatRupiah(infoBayar.nominal)}</p>
                            <p className="instruksi-teks">
                                Silakan transfer ke:<br />
                                <strong>Bank BCA</strong> - 123-456-7890<br />
                                a.n. PT Rumah Karsa Properti
                            </p>
                            <button 
                                onClick={handleBuatPembayaran} 
                                className="btn-primary"
                                disabled={sedangKirim}
                            >
                                {sedangKirim ? "Memproses..." : infoBayar.label}
                            </button>
                        </div>
                    ) : (
                        <p>Belum ada tindakan pembayaran yang tersedia.</p>
                    )}
                </div>
            </div>

            <div className="pembayaran-card riwayat-card">
                <h2>Riwayat Pembayaran</h2>
                {riwayat.length === 0 ? (
                    <p className="teks-kosong">Belum ada riwayat pembayaran.</p>
                ) : (
                    <div className="tabel-responsive">
                        <table>
                            <thead>
                                <tr>
                                    <th>Jenis</th>
                                    <th>Metode</th>
                                    <th>Nominal</th>
                                    <th>Status</th>
                                    <th>Tanggal Bayar</th>
                                    <th>No. Kuitansi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {riwayat.map((item) => (
                                    <tr key={item.id_pembayaran}>
                                        <td>{item.jenis}</td>
                                        <td>{item.metode === "transfer_bank" ? "Transfer Bank" : "Tunai"}</td>
                                        <td>{formatRupiah(item.nominal)}</td>
                                        <td><span className={`status-badge status-${item.status}`}>{item.status?.replace(/_/g, ' ')}</span></td>
                                        <td>{item.tanggal_bayar ? new Date(item.tanggal_bayar).toLocaleString('id-ID') : "-"}</td>
                                        <td>{item.no_kuitansi || "-"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}