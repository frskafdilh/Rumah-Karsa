import { useState, useEffect } from "react";
import "../../styles/Pembayaran.css";

const dataVerifikasiDummy = [
{
    id: 4,
    kode_transaksi: "TRX-1796361472841",
    jenis: "DP",
    metode: "transfer_bank",
    nominal: 250000000,
    status: "menunggu_verifikasi",
    bukti_tautan: "https://via.placeholder.com/300"
},
{
    id: 2,
    kode_transaksi: "TRX-1796361425268",
    jenis: "DP",
    metode: "tunai",
    nominal: 250000000,
    status: "menunggu_verifikasi",
    bukti_tautan: null
}
];

export default function VerifikasiPembayaran() {
    const [daftarPembayaran, setDaftarPembayaran] = useState(dataVerifikasiDummy);
    const [kuitansiInput, setKuitansiInput] = useState({});
    const [previewBukti, setPreviewBukti] = useState(null);

useEffect(() => {
    document.body.style.backgroundColor = '#F7F3ED';
    return () => {
        document.body.style.backgroundColor = '';
    };
}, []);

const formatRupiah = (angka) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(angka);
};

const handleVerifikasi = (id, statusBaru) => {
    if (statusBaru === "berhasil") {
        const metode = daftarPembayaran.find(p => p.id === id).metode;
        if (metode === "tunai" && !kuitansiInput[id]) {
        return alert("Wajib mengisi Nomor Kuitansi untuk pembayaran tunai!");
        }
    }
    
    const dataTerbaru = daftarPembayaran.map(p => 
        p.id === id ? { ...p, status: statusBaru, no_kuitansi: kuitansiInput[id] } : p
    );
    setDaftarPembayaran(dataTerbaru);
    alert(`Pembayaran berhasil diubah menjadi ${statusBaru}`);
};

return (
    <div className="pembayaran-container">
        <h1 className="pembayaran-title">Verifikasi Pembayaran</h1>

    <div className="pembayaran-card riwayat-card">
        <h2>Daftar Menunggu Verifikasi</h2>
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
                <tr key={item.id}>
                    <td>{item.id}</td>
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
                    <td>
                    {item.metode === "tunai" && item.status === "menunggu_verifikasi" && (
                        <input 
                        type="text" 
                        placeholder="Input No. Kuitansi"
                        value={kuitansiInput[item.id] || ""}
                        onChange={(e) => setKuitansiInput({...kuitansiInput, [item.id]: e.target.value})}
                        className="input-kuitansi"
                    />
                    )}
                    {item.no_kuitansi || "-"}
                    </td>
                    <td className="aksi-verifikasi">
                    <button 
                        onClick={() => handleVerifikasi(item.id, "berhasil")} 
                        className="btn-success"
                    >
                    Setujui
                    </button>
                    <button 
                        onClick={() => handleVerifikasi(item.id, "gagal")} 
                        className="btn-danger"
                    >
                    Tolak
                    </button>
                </td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>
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