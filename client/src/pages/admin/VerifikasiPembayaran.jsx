import { useState, useEffect } from "react";
import "../../styles/pembayaran.css";

const API_URL = "http://localhost:5000/api";

const getAuthHeaders = () => {
    const token = localStorage.getItem("rk_token");
    return {
        "Content-Type": "application/json",
        ...(token ? { "Authorization": `Bearer ${token}` } : {})
    };
};

const getUserId = () => {
    try {
        const pengguna = JSON.parse(localStorage.getItem("rk_pengguna"));
        return pengguna?.id_pengguna || null;
    } catch {
        return null;
    }
};

export default function VerifikasiPembayaran() {
    const [daftarPembayaran, setDaftarPembayaran] = useState([]);
    const [kuitansiInput, setKuitansiInput] = useState({});
    const [previewBukti, setPreviewBukti] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        document.body.style.backgroundColor = '#f5f1eb';
        return () => { document.body.style.backgroundColor = ''; };
    }, []);

    const ambilData = async () => {
        try {
            const res = await fetch(`${API_URL}/pembayaran/menunggu-verifikasi`, {
                headers: getAuthHeaders()
            });
            const json = await res.json();
            if (json.success) setDaftarPembayaran(json.data);
        } catch (err) {
            console.error("Gagal memuat data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { ambilData(); }, []);

    const formatRupiah = (angka) => {
        return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(angka);
    };

    const handleVerifikasi = async (id, statusBaru) => {
        if (statusBaru === "berhasil") {
            const item = daftarPembayaran.find(p => p.id_pembayaran === id);
            if (item?.metode === "tunai" && !kuitansiInput[id]) {
                return alert("Wajib mengisi Nomor Kuitansi untuk pembayaran tunai!");
            }
        }

        const token = localStorage.getItem("rk_token");
        const userId = getUserId();

        if (!token) {
            return alert("Sesi login habis. Silakan login ulang.");
        }

        if (!userId) {
            return alert("Data pengguna tidak valid. Silakan login ulang.");
        }

        try {
            const res = await fetch(`${API_URL}/pembayaran/${id}/verifikasi`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    status: statusBaru,
                    diverifikasi_oleh: userId,
                    no_kuitansi: kuitansiInput[id] || null
                })
            });
            const json = await res.json();
            if (json.success) {
                alert(`Pembayaran berhasil diubah menjadi ${statusBaru}`);
                setKuitansiInput({ ...kuitansiInput, [id]: undefined });
                ambilData();
            } else {
                alert(json.message || "Gagal memverifikasi pembayaran");
            }
        } catch (err) {
            alert("Gagal memverifikasi pembayaran");
        }
    };

    if (loading) return <div className="pembayaran-container"><p>Memuat...</p></div>;

    return (
        <div className="pembayaran-container">
            <div className="pembayaran-banner">
                <h1 className="pembayaran-title">Verifikasi Pembayaran</h1>
                <p className="pembayaran-subtitle">Periksa bukti transfer dan pembayaran dari pelanggan.</p>
            </div>

            <div className="pembayaran-card riwayat-card">
                <div className="card-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 11l3 3L22 4" />
                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                </div>
                <h2>Daftar Menunggu Verifikasi</h2>
                
                {daftarPembayaran.length === 0 ? (
                    <p className="teks-kosong">Tidak ada pembayaran yang menunggu verifikasi.</p>
                ) : (
                    <div className="tabel-responsive">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Kode Transaksi</th>
                                    <th>Jenis</th>
                                    <th>Metode</th>
                                    <th>Nominal</th>
                                    <th>Bukti</th>
                                    <th>No. Kuitansi</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {daftarPembayaran.map((item) => (
                                    <tr key={item.id_pembayaran}>
                                        <td>{item.id_pembayaran}</td>
                                        <td>{item.kode_transaksi}</td>
                                        <td>{item.jenis}</td>
                                        <td>{item.metode === "transfer_bank" ? "Transfer" : "Tunai"}</td>
                                        <td>{formatRupiah(item.nominal)}</td>
                                        <td>
                                            {item.bukti_tautan ? (
                                                <img 
                                                    src={item.bukti_tautan} 
                                                    alt="Bukti Transfer" 
                                                    className="bukti-image"
                                                    onClick={() => setPreviewBukti(item.bukti_tautan)}
                                                />
                                            ) : (
                                                <span className="teks-kosong">Tidak ada</span>
                                            )}
                                        </td>
                                        <td className="col-kuitansi">
                                            {item.metode === "tunai" && (
                                                <input 
                                                    type="text" 
                                                    placeholder="Input No. Kuitansi"
                                                    value={kuitansiInput[item.id_pembayaran] || ""}
                                                    onChange={(e) => setKuitansiInput({...kuitansiInput, [item.id_pembayaran]: e.target.value})}
                                                    className="input-kuitansi"
                                                />
                                            )}
                                            {item.no_kuitansi || "-"}
                                        </td>
                                        <td className="aksi-verifikasi">
                                            <button onClick={() => handleVerifikasi(item.id_pembayaran, "berhasil")} className="btn-success">Setujui</button>
                                            <button onClick={() => handleVerifikasi(item.id_pembayaran, "gagal")} className="btn-danger">Tolak</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {previewBukti && (
                <div className="modal-preview" onClick={() => setPreviewBukti(null)}>
                    <div className="modal-preview-content" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-preview-close" onClick={() => setPreviewBukti(null)}>×</button>
                        <img src={previewBukti} alt="Preview Bukti" className="modal-preview-image" />
                    </div>
                </div>
            )}
        </div>
    );
}