import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ambilPropertiSementara } from "../services/dataSementara.js";
import { formatRupiah } from "../utils/kpr.js";
import "../styles/Pemesanan.css";

export default function Pemesanan() {
  const { id_properti: idProperti } = useParams();
  const [properti, setProperti] = useState(null);
  const [sedangMuat, setSedangMuat] = useState(true);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    let dibatalkan = false;
    setSedangMuat(true);
    setGalat("");

    ambilPropertiSementara(idProperti)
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

  if (sedangMuat) {
    return <main className="pemesanan"><p>Memuat data properti...</p></main>;
  }

  if (galat) {
    return <main className="pemesanan"><p className="pemesanan-galat">{galat}</p></main>;
  }

  if (!properti) {
    return (
      <main className="pemesanan">
        <h1>Properti tidak ditemukan</h1>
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

  return (
    <main className="pemesanan">
      <h1>Pemesanan Properti</h1>
      <h2>{properti.nama}</h2>
      <p className="pemesanan-harga">{formatRupiah(Number(properti.harga_jual))}</p>
      <p>(Form pilihan pembayaran menyusul di langkah berikutnya.)</p>
    </main>
  );
}