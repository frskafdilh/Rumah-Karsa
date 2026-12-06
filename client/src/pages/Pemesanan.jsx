import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ambilProperti, ambilDaftarBank } from "../services/apiProperti.js";
import {
  formatRupiah,
  hitungSimulasi,
  PILIHAN_TENOR,
  DP_MIN,
  DP_MAKS,
} from "../utils/kpr.js";
import { bentukBodyTransaksi } from "../utils/transaksi.js";
import { gunakanOtentikasi } from "../services/KonteksOtentikasi.jsx";
import { panggilApi } from "../services/apiTransaksi.js";
import "../styles/Pemesanan.css";

export default function Pemesanan() {
  const { id_properti: idProperti } = useParams();
  const [properti, setProperti] = useState(null);
  const [sedangMuat, setSedangMuat] = useState(true);
  const [galat, setGalat] = useState("");

  const [daftarBank, setDaftarBank] = useState([]);
  const [jenis, setJenis] = useState("");
  const [skema, setSkema] = useState("");
  const [dpPersen, setDpPersen] = useState("");
  const [idBank, setIdBank] = useState("");
  const [tenor, setTenor] = useState("");
  const { token } = gunakanOtentikasi();
  const [sedangKirim, setSedangKirim] = useState(false);
  const [galatKirim, setGalatKirim] = useState("");
  const [hasil, setHasil] = useState(null);

  useEffect(() => {
    let dibatalkan = false;
    setSedangMuat(true);
    setGalat("");

    ambilProperti(idProperti)
      .then((data) => {
        if (!dibatalkan) setProperti(data);
      })
      .catch(() => {
        if (!dibatalkan) setGalat("Gagal memuat data properti.");
      })
      .finally(() => {
        if (!dibatalkan) setSedangMuat(false);
      });

    return () => {
      dibatalkan = true;
    };
  }, [idProperti]);

  useEffect(() => {
    let dibatalkan = false;
    ambilDaftarBank()
      .then((data) => {
        if (!dibatalkan) setDaftarBank(data);
      })
      .catch(() => {});
    return () => {
      dibatalkan = true;
    };
  }, []);

  if (sedangMuat) {
    return (
      <main className="pemesanan">
        <p>Memuat data properti...</p>
      </main>
    );
  }

  if (galat) {
    return (
      <main className="pemesanan">
        <p className="pemesanan-galat">{galat}</p>
      </main>
    );
  }

  if (!properti) {
    return (
      <main className="pemesanan">
        <h1>Properti tidak ditemukan</h1>
        <Link to="/">Kembali ke beranda</Link>
      </main>
    );
  }

  if (hasil) {
    return (
      <main className="pemesanan">
        <h1>Pemesanan berhasil dibuat</h1>
        <section className="pemesanan-ringkasan">
          <h3>{properti.nama}</h3>
          <p>
            Kode transaksi:{" "}
            <strong className="pemesanan-kode">{hasil.kode}</strong>
          </p>
          <p>Total nilai: {formatRupiah(Number(hasil.total_nilai))}</p>
          <p>Status: {hasil.status.replace(/_/g, " ")}</p>
        </section>
        <p>Langkah berikutnya: pilih metode dan unggah bukti pembayaran.</p>
        <Link
          to={`/pembayaran/${hasil.id_transaksi}`}
          className="pemesanan-tombol pemesanan-tombol-tautan"
        >
          Lanjut ke Pembayaran
        </Link>
        <Link to="/">Kembali ke beranda</Link>
      </main>
    );
  }

  if (!properti.dijual || properti.harga_jual === null) {
    return (
      <main className="pemesanan">
        <h1>{properti.nama}</h1>
        <p className="pemesanan-galat">Properti ini tidak dijual.</p>
        <Link to="/">Kembali ke beranda</Link>
      </main>
    );
  }

  if (properti.status_ketersediaan !== "tersedia") {
    return (
      <main className="pemesanan">
        <h1>{properti.nama}</h1>
        <p className="pemesanan-galat">
          Properti ini sedang {properti.status_ketersediaan} dan belum bisa dipesan.
        </p>
        <Link to="/">Kembali ke beranda</Link>
      </main>
    );
  }

  function pilihJenis(nilai) {
    setJenis(nilai);
    setSkema("");
    setDpPersen("");
    setIdBank("");
    setTenor("");
  }

  function pilihSkema(nilai) {
    setSkema(nilai);
    if (nilai === "penuh") setDpPersen("");
  }

  function ubahDp(event) {
    setDpPersen(event.target.value.replace(/\D/g, "").slice(0, 2));
  }

  const harga = Number(properti.harga_jual);
  const perluDp = jenis === "kpr" || (jenis === "tunai" && skema === "bertahap");
  const dpAngka = Number(dpPersen);
  const dpOk = perluDp && Number.isInteger(dpAngka) && dpAngka >= DP_MIN && dpAngka <= DP_MAKS;
  const dpRupiah = dpOk ? Math.round((harga * dpAngka) / 100) : 0;
  const bank = daftarBank.find((b) => String(b.id_bank) === idBank);
  const simulasiKpr =
    jenis === "kpr" && dpOk && bank && tenor
      ? hitungSimulasi(harga, dpAngka, Number(tenor), bank.suku_bunga)
      : null;

  const { badan, galat: galatBody } = bentukBodyTransaksi({
    idProperti: properti.id_properti,
    jenisPelunasan: jenis,
    skema,
    dpPersen,
    idBank,
  });

  async function kirimPemesanan() {
    if (!badan || sedangKirim) return;
    setSedangKirim(true);
    setGalatKirim("");
    try {
      const data = await panggilApi("/api/transaksi", {
        metode: "POST",
        badan,
        token,
      });
      const hasilData = data?.data ?? data;
      localStorage.setItem(`transaksi_${hasilData.id_transaksi}`, JSON.stringify(hasilData));
      setHasil(hasilData);
    } catch (e) {
      setGalatKirim(
        e.status === 401 ? "Sesi Anda berakhir. Silakan masuk lagi." : e.message
      );
    } finally {
      setSedangKirim(false);
    }
  }

  return (
    <main className="pemesanan">
      <h1>Pemesanan Properti</h1>
      <h2>{properti.nama}</h2>
      <p className="pemesanan-harga">{formatRupiah(harga)}</p>

      <fieldset className="pemesanan-grup">
        <legend>Cara pelunasan</legend>
        <div className="pemesanan-pilihan">
          <label className="pemesanan-kartu">
            <input
              type="radio"
              name="jenis"
              checked={jenis === "tunai"}
              onChange={() => pilihJenis("tunai")}
            />
            <span className="pemesanan-kartu-isi">
              <strong>Tunai</strong>
              <small>Dibayar langsung, penuh atau bertahap</small>
            </span>
          </label>
          <label className="pemesanan-kartu">
            <input
              type="radio"
              name="jenis"
              checked={jenis === "kpr"}
              onChange={() => pilihJenis("kpr")}
            />
            <span className="pemesanan-kartu-isi">
              <strong>KPR</strong>
              <small>Cicilan lewat bank</small>
            </span>
          </label>
        </div>
      </fieldset>

      {jenis === "tunai" && (
        <fieldset className="pemesanan-grup">
          <legend>Skema pembayaran</legend>
          <div className="pemesanan-pilihan">
            <label className="pemesanan-kartu">
              <input
                type="radio"
                name="skema"
                checked={skema === "penuh"}
                onChange={() => pilihSkema("penuh")}
              />
              <span className="pemesanan-kartu-isi">
                <strong>Penuh</strong>
                <small>Lunas sekaligus</small>
              </span>
            </label>
            <label className="pemesanan-kartu">
              <input
                type="radio"
                name="skema"
                checked={skema === "bertahap"}
                onChange={() => pilihSkema("bertahap")}
              />
              <span className="pemesanan-kartu-isi">
                <strong>Bertahap</strong>
                <small>DP dulu, lalu pelunasan</small>
              </span>
            </label>
          </div>
        </fieldset>
      )}

      {jenis === "kpr" && (
        <div className="pemesanan-grup">
          <label htmlFor="bank">Bank</label>
          <select id="bank" value={idBank} onChange={(e) => setIdBank(e.target.value)}>
            <option value="">Pilih bank</option>
            {daftarBank.map((b) => (
              <option key={b.id_bank} value={b.id_bank}>
                {b.nama_bank}
              </option>
            ))}
          </select>
        </div>
      )}

      {perluDp && (
        <div className="pemesanan-grup">
          <label htmlFor="dp">Uang muka (DP) dalam persen</label>
          <input
            id="dp"
            type="text"
            inputMode="numeric"
            placeholder="Contoh: 20"
            value={dpPersen}
            onChange={ubahDp}
          />
          <small>
            Isi {DP_MIN} sampai {DP_MAKS}.
          </small>
          {dpOk && <p>DP: {formatRupiah(dpRupiah)}</p>}
        </div>
      )}

      {jenis === "kpr" && (
        <div className="pemesanan-grup">
          <label htmlFor="tenor">Lama cicilan (untuk simulasi)</label>
          <select id="tenor" value={tenor} onChange={(e) => setTenor(e.target.value)}>
            <option value="">Pilih lama cicilan</option>
            {PILIHAN_TENOR.map((bulan) => (
              <option key={bulan} value={bulan}>
                {bulan} bulan ({bulan / 12} tahun)
              </option>
            ))}
          </select>
        </div>
      )}

      {simulasiKpr && (
        <section className="pemesanan-ringkasan">
          <h3>Simulasi KPR</h3>
          <p>Pokok pinjaman: {formatRupiah(simulasiKpr.pokok)}</p>
          <p>
            Cicilan per bulan: <strong>{formatRupiah(simulasiKpr.cicilanPerBulan)}</strong>
          </p>
          <p>Total pembayaran: {formatRupiah(simulasiKpr.totalPembayaran)}</p>
          <p>Total bunga: {formatRupiah(simulasiKpr.totalBunga)}</p>
          <small>
            Estimasi dengan asumsi bunga tetap {bank.suku_bunga}% per tahun. Lama cicilan
            hanya untuk simulasi dan tidak dikirim ke sistem.
          </small>
        </section>
      )}

      {!badan && jenis && <p className="pemesanan-petunjuk">{galatBody}</p>}
      {galatKirim && (
        <p className="pemesanan-galat" role="alert">
          {galatKirim}
        </p>
      )}

      <button
        type="button"
        className="pemesanan-tombol"
        onClick={kirimPemesanan}
        disabled={!badan || sedangKirim}
      >
        {sedangKirim ? "Mengirim..." : "Buat Pemesanan"}
      </button>
    </main>
  );
}