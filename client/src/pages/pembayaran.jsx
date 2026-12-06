import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../services/api";
import "../styles/pembayaran.css";

const formatRupiah = (nilai) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(Number(nilai || 0));

const formatTanggal = (nilai) => nilai ? new Date(nilai).toLocaleString("id-ID") : "-";

function tentukanTagihan(transaksi, riwayat) {
  if (!transaksi) return null;
  const sudahDibayar = riwayat
    .filter((item) => item.status === "berhasil")
    .reduce((total, item) => total + Number(item.nominal), 0);
  if (transaksi.status === "menunggu_pembayaran") {
    return { jenis: "PEMBAYARAN_PENUH", nominal: Number(transaksi.total_nilai) };
  }
  if (transaksi.status === "menunggu_dp") {
    return {
      jenis: "DP",
      nominal: Math.round(Number(transaksi.total_nilai) * Number(transaksi.dp_persen) / 100),
    };
  }
  if (["menunggu_pelunasan", "kpr_disetujui"].includes(transaksi.status)) {
    return {
      jenis: transaksi.status === "menunggu_pelunasan" ? "PELUNASAN" : "PENCAIRAN_KPR",
      nominal: Math.max(0, Number(transaksi.total_nilai) - sudahDibayar),
    };
  }
  return null;
}

export default function Pembayaran() {
  const { id_transaksi: idTransaksi } = useParams();
  const [transaksi, setTransaksi] = useState(null);
  const [riwayat, setRiwayat] = useState([]);
  const [metode, setMetode] = useState("transfer_bank");
  const [bukti, setBukti] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [mengirim, setMengirim] = useState(false);
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");

  const muatData = useCallback(async () => {
    if (!idTransaksi) {
      setGalat("ID transaksi tidak ditemukan. Buka pembayaran dari halaman pemesanan.");
      setMemuat(false);
      return;
    }
    setMemuat(true);
    setGalat("");
    try {
      const [hasilTransaksi, hasilRiwayat] = await Promise.all([
        apiRequest(`/transaksi/${idTransaksi}`),
        apiRequest(`/pembayaran/transaksi/${idTransaksi}`),
      ]);
      setTransaksi(hasilTransaksi.data);
      setRiwayat(hasilRiwayat.data || []);
    } catch (error) {
      setGalat(error.message);
    } finally {
      setMemuat(false);
    }
  }, [idTransaksi]);

  useEffect(() => { muatData(); }, [muatData]);

  const tagihan = useMemo(() => tentukanTagihan(transaksi, riwayat), [transaksi, riwayat]);

  async function kirimPembayaran(event) {
    event.preventDefault();
    if (!tagihan || mengirim) return;
    if (metode === "transfer_bank" && !bukti) {
      setGalat("Pilih bukti transfer terlebih dahulu.");
      return;
    }
    setMengirim(true);
    setGalat("");
    setPesan("");
    try {
      const hasil = await apiRequest("/pembayaran", {
        method: "POST",
        body: JSON.stringify({
          id_transaksi: Number(idTransaksi),
          jenis: tagihan.jenis,
          metode,
          nominal: tagihan.nominal,
          batas_bayar: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        }),
      });
      if (metode === "transfer_bank") {
        const formData = new FormData();
        formData.append("bukti", bukti);
        await apiRequest(`/pembayaran/${hasil.data.id_pembayaran}/bukti`, {
          method: "PATCH", body: formData,
        });
      }
      setBukti(null);
      setPesan(metode === "transfer_bank"
        ? "Bukti pembayaran berhasil dikirim dan menunggu verifikasi admin."
        : "Pembayaran tunai tercatat dan menunggu verifikasi petugas.");
      await muatData();
    } catch (error) {
      setGalat(error.message);
    } finally {
      setMengirim(false);
    }
  }

  if (memuat) return <div className="pembayaran-container"><p>Memuat data pembayaran...</p></div>;

  return (
    <main className="pembayaran-container">
      <header className="pembayaran-banner">
        <h1 className="pembayaran-title">Pembayaran Transaksi</h1>
        <p className="pembayaran-subtitle">Lihat tagihan, kirim bukti transfer, dan pantau verifikasi pembayaran.</p>
      </header>
      {galat && <p className="pesan-info" role="alert">{galat}</p>}
      {pesan && <p className="pesan-info" role="status">{pesan}</p>}

      {transaksi && (
        <section className="pembayaran-card">
          <h2>Ringkasan Transaksi</h2>
          <div className="info-row"><span>Kode transaksi</span><strong>{transaksi.kode}</strong></div>
          <div className="info-row"><span>Properti</span><strong>{transaksi.nama_properti}</strong></div>
          <div className="info-row"><span>Total transaksi</span><strong>{formatRupiah(transaksi.total_nilai)}</strong></div>
          <div className="info-row"><span>Jenis pembelian</span><strong>{transaksi.jenis_pelunasan === "kpr" ? "KPR" : `Tunai ${transaksi.skema_pembayaran || ""}`}</strong></div>
          <div className="info-row"><span>Status transaksi</span><strong>{transaksi.status.replaceAll("_", " ")}</strong></div>
        </section>
      )}

      {tagihan && tagihan.nominal > 0 ? (
        <section className="pembayaran-card">
          <h2>Tagihan Berikutnya</h2>
          <p className="harga-utama">{formatRupiah(tagihan.nominal)}</p>
          <p>Jenis pembayaran: {tagihan.jenis.replaceAll("_", " ")}</p>
          <p>Transfer dilakukan ke rekening resmi yang dikonfirmasi admin. Pembayaran tunai diserahkan langsung kepada agen atau penjual dan harus mendapat kuitansi.</p>
          <form onSubmit={kirimPembayaran} className="form-unggah">
            <label htmlFor="metode-pembayaran">Metode pembayaran</label>
            <select id="metode-pembayaran" value={metode} onChange={(event) => setMetode(event.target.value)}>
              <option value="transfer_bank">Transfer bank</option>
              <option value="tunai">Tunai kepada agen/penjual</option>
            </select>
            {metode === "transfer_bank" && (
              <>
                <label htmlFor="bukti-transfer">Bukti transfer (JPG, PNG, PDF; maksimal 5 MB)</label>
                <input
                  id="bukti-transfer" type="file"
                  accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                  onChange={(event) => setBukti(event.target.files?.[0] || null)}
                />
              </>
            )}
            <button type="submit" className="btn-primary" disabled={mengirim}>
              {mengirim ? "Mengirim..." : "Kirim Pembayaran"}
            </button>
          </form>
        </section>
      ) : transaksi && (
        <section className="pembayaran-card">
          <h2>Belum Ada Tagihan Pembayaran</h2>
          <p>{transaksi.status === "dp_dibayar"
            ? "DP sudah diterima. Admin perlu mencatat tahap berikutnya sesuai jenis transaksi."
            : transaksi.status === "menunggu_kpr"
              ? "Pengajuan KPR sedang diproses bank. Pembayaran pencairan dicatat setelah bank menyetujui dan dana diterima penjual."
              : transaksi.status === "kpr_ditolak"
                ? "Bank menolak pengajuan KPR. Tindak lanjut dilakukan bersama agen sesuai kesepakatan."
                : "Tidak ada tagihan yang dapat dibayar pada status transaksi saat ini."}</p>
        </section>
      )}

      <section className="pembayaran-card riwayat-card">
        <h2>Riwayat Pembayaran</h2>
        {riwayat.length === 0 ? <p className="teks-kosong">Belum ada riwayat pembayaran.</p> : (
          <div className="tabel-responsive">
            <table>
              <thead><tr><th>Jenis</th><th>Metode</th><th>Nominal</th><th>Status</th><th>Tanggal</th><th>Kuitansi</th></tr></thead>
              <tbody>{riwayat.map((item) => (
                <tr key={item.id_pembayaran}>
                  <td>{item.jenis}</td>
                  <td>{item.metode === "transfer_bank" ? "Transfer bank" : "Tunai"}</td>
                  <td>{formatRupiah(item.nominal)}</td>
                  <td>{item.status.replaceAll("_", " ")}</td>
                  <td>{formatTanggal(item.tanggal_bayar || item.dibuat_pada)}</td>
                  <td>{item.no_kuitansi || "-"}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
      <Link to="/properti">Kembali ke katalog properti</Link>
    </main>
  );
}