import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "../styles/Pembayaran.css";

const API_URL = "http://localhost:5000/api";

export default function Pembayaran() {
    const { id_transaksi } = useParams();
    const [transaksi, setTransaksi] = useState(null);
    const [riwayat, setRiwayat] = useState([]);
    const [buktiFile, setBuktiFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [pesan, setPesan] = useState("");

    useEffect(() => {
        document.body.style.backgroundColor = '#f5f1eb';
        return () => { document.body.style.backgroundColor = ''; };
    }, []);

    useEffect(() => {
        const ambilData = async () => {
        try {
            const id = id_transaksi || 10;
            const res = await fetch(`${API_URL}/pembayaran/transaksi/${id}`);
            const json = await res.json();
            if (json.success) {
            setRiwayat(json.data);
            if (json.data.length > 0) {
                setTransaksi({
                kode: `TRX-${id}`,
                total_nilai: json.data[0].nominal,
                status: json.data[0].status,
                jenis_pelunasan: "tunai",
                skema_pembayaran: json.data[0].jenis === "DP" ? "bertahap" : "penuh"
                });
            }
            }
        } catch (err) {
            setPesan("Gagal memuat data pembayaran");
        } finally {
            setLoading(false);
        }
        };
        ambilData();
    }, [id_transaksi]);

    const formatRupiah = (angka) => {
        return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(angka);
    };

        const handleUnggahBukti = async (e) => {
    e.preventDefault();
    if (!buktiFile) return alert("Pilih file bukti terlebih dahulu");

    const pembayaranTertunda = riwayat.find(r => 
        r.status === "tertunda" || r.status === "menunggu_verifikasi"
    );

    if (!pembayaranTertunda) {
        return alert("Semua pembayaran sudah terverifikasi. Tidak perlu upload bukti lagi.");
    }

    try {
        const res = await fetch(`${API_URL}/pembayaran/${pembayaranTertunda.id_pembayaran}/bukti`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bukti_tautan: `https://storage.supabase.co/${buktiFile.name}` })
        });
        const json = await res.json();
        if (json.success) {
        alert("Bukti berhasil diunggah! Menunggu verifikasi admin.");
        setPesan("Bukti berhasil diunggah");
        setBuktiFile(null);
        // Refresh data
        window.location.reload();
        } else {
        alert(json.message);
        }
    } catch (err) {
        alert("Gagal mengunggah bukti");
    }
    };

    if (loading) return <div className="pembayaran-container"><p>Memuat...</p></div>;

    return (
        <div className="pembayaran-container">
        <div className="pembayaran-banner">
            <h1 className="pembayaran-title">Pembayaran Transaksi</h1>
            <p className="pembayaran-subtitle">Kelola pembayaran, unggah bukti transfer, dan pantau status transaksi Anda.</p>
        </div>

        {pesan && <div className="pesan-info">{pesan}</div>}

        {transaksi && (
            <div className="pembayaran-grid">
            <div className="pembayaran-card">
                <div className="card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="5" width="20" height="14" rx="2" />
                    <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
                </div>
                <h2>Ringkasan Transaksi</h2>
                <div className="info-row"><span>Kode Transaksi</span><strong>{transaksi.kode}</strong></div>
                <div className="info-row"><span>Total Nilai</span><strong className="harga-utama">{formatRupiah(transaksi.total_nilai)}</strong></div>
                <div className="info-row"><span>Skema</span><strong>{transaksi.jenis_pelunasan} - {transaksi.skema_pembayaran}</strong></div>
                <div className="info-row"><span>Status</span><span className={`status-badge status-${transaksi.status}`}>{transaksi.status?.replace('_', ' ')}</span></div>
            </div>

            <div className="pembayaran-card">
                <div className="card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
                </div>
                <h2>Instruksi Pembayaran</h2>
                <p className="instruksi-teks">
                Silakan transfer ke rekening resmi Rumah Karsa atau serahkan tunai kepada agen.
                <br /><br />
                <strong>Bank BCA</strong>
                No. Rek: 123-456-7890
                a.n. PT Rumah Karsa Properti
                </p>

                <form onSubmit={handleUnggahBukti} className="form-unggah">
                <label htmlFor="bukti-transfer">Unggah Bukti Transfer</label>
                <input 
                    id="bukti-transfer"
                    type="file" 
                    accept="image/*,application/pdf"
                    onChange={(e) => setBuktiFile(e.target.files[0])}
                    required
                />
                <button type="submit" className="btn-primary">Kirim Bukti</button>
                </form>
            </div>
            </div>
        )}

        <div className="pembayaran-card riwayat-card">
            <div className="card-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
            </svg>
            </div>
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
                        <td><span className={`status-badge status-${item.status}`}>{item.status?.replace('_', ' ')}</span></td>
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