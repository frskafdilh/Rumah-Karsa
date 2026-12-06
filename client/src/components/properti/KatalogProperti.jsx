import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { apiRequest } from "../../services/api";
import DetailProperti from "./DetailProperti";
import "../../styles/Properti.css";

const formatHarga = (harga) =>
  harga == null ? "" : Number(harga).toLocaleString("id-ID");

function buatDataProperti(data, foto) {
  return {
    id: data.id_properti,
    nama: data.nama,
    kategori: data.nama_tipe,
    tipe: data.tipe_detail,
    gambar: foto,
    status: [
      ...(data.dijual ? ["Dijual"] : []),
      ...(data.disewakan ? ["Disewakan"] : []),
    ],
    ketersediaan: data.status_ketersediaan,
    lokasi: data.alamat || "",
    hargaJual: formatHarga(data.harga_jual),
    hargaSewa: data.harga_sewa == null
      ? ""
      : `${formatHarga(data.harga_sewa)}/tahun`,
    kamarTidur: data.kamar_tidur,
    kamarMandi: data.kamar_mandi,
    luasTanah: data.luas_tanah ? `${data.luas_tanah} m²` : "",
    luasBangunan: data.luas_bangunan ? `${data.luas_bangunan} m²` : "",
    deskripsi: data.deskripsi,
    fasilitas: data.fasilitas
      ? data.fasilitas.split(",").map((item) => item.trim())
      : [],
  };
}

function formatStatus(status) {
  return {
    tersedia: "Tersedia",
    dipesan: "Dipesan",
    terjual: "Terjual",
  }[status] || "Belum diketahui";
}

export default function KatalogProperti({ mode = "katalog" }) {
  const [properti, setProperti] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [lokasi, setLokasi] = useState("");
  const [pilihan, setPilihan] = useState(null);

  const isHome = mode === "home";

  useEffect(() => {
    async function ambilProperti() {
      try {
        const response = await apiRequest("/properti");
        const hasil = await Promise.all(
          response.data.map(async (item) => {
            const foto = await apiRequest(
              `/properti/${item.id_properti}/foto`
            );
            return buatDataProperti(item, foto.data[0]?.tautan || "");
          })
        );

        setProperti(hasil);
      } catch (err) {
        setError(err.message || "Gagal mengambil data properti.");
      } finally {
        setLoading(false);
      }
    }

    ambilProperti();
  }, []);

  const propertiTersedia = properti.filter(
    (item) => item.ketersediaan === "tersedia"
  );

  const propertiTampil = propertiTersedia.filter((item) => {
    const cocokKategori =
      kategori === "Semua" || item.kategori === kategori;

    const cocokStatus =
      status === "Semua" || item.status.includes(status);

    const cocokLokasi = item.lokasi
      .toLowerCase()
      .includes(lokasi.toLowerCase());

    return cocokKategori && cocokStatus && cocokLokasi;
  });

  const daftarProperti = isHome
    ? propertiTersedia.slice(0, 6)
    : propertiTampil;

  return (
    <section id="properties" className="property-section">
      <div className="property-container">
        <div
          className={`property-heading ${
            isHome ? "property-heading-home" : ""
          }`}
        >
          <div className="property-title">
            <span className="property-eyebrow">
              {isHome ? "PROPERTI PILIHAN" : "KATALOG PROPERTI"}
            </span>

            <h2>
              {isHome
                ? "Temukan Properti Terbaik Untuk Anda"
                : "Jelajahi Semua Properti"}
            </h2>
          </div>

          {isHome ? (
            <Link to="/properti" className="property-more-button">
              Lihat Selengkapnya
              <span>→</span>
            </Link>
          ) : (
            <div className="property-filters">
              <span className="filter-label">Filter:</span>

              <div className="filter-group">
                {["Semua", "Rumah", "Apartemen"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setKategori(item)}
                    className={`filter-chip ${
                      kategori === item ? "active" : ""
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="filter-group">
                {["Semua", "Dijual", "Disewakan"].map((item) => {
                  const kelas = {
                    Semua: "active",
                    Dijual: "active-sold",
                    Disewakan: "active-rent",
                  }[item];

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setStatus(item)}
                      className={`filter-chip ${
                        status === item ? kelas : ""
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>

              <label className="location-search">
                <Search size={18} strokeWidth={1.8} />
                <input
                  type="search"
                  value={lokasi}
                  onChange={(event) => setLokasi(event.target.value)}
                  placeholder="Cari lokasi..."
                />
              </label>
            </div>
          )}
        </div>

        {!isHome && (
          <p className="property-count">
            Menampilkan {propertiTampil.length} properti
          </p>
        )}

        {loading ? (
          <p className="property-empty-state">
            Memuat data properti...
          </p>
        ) : error ? (
          <p className="property-empty-state">{error}</p>
        ) : daftarProperti.length === 0 ? (
          <p className="property-empty-state">
            Tidak ada properti yang sesuai dengan filter tersebut.
          </p>
        ) : (
          <div className="property-grid">
            {daftarProperti.map((item) => (
              <article key={item.id} className="property-card">
                <button
                  type="button"
                  className="property-card-button"
                  onClick={() => setPilihan(item)}
                >
                  <div className="property-image-wrapper">
                    {item.gambar && (
                      <img
                        src={item.gambar}
                        alt={item.nama}
                        loading="lazy"
                        className="property-image"
                      />
                    )}

                    <div className="property-badges">
                      <span className="property-status">
                        {item.status.join(" & ")}
                      </span>

                      <span
                        className={`property-availability availability-${item.ketersediaan}`}
                      >
                        {formatStatus(item.ketersediaan)}
                      </span>
                    </div>
                  </div>

                  <div className="property-card-content">
                    <div className="property-card-meta">
                      <span className="property-category">
                        {item.kategori}
                      </span>

                      <span className="property-detail-link">
                        Detail →
                      </span>
                    </div>

                    <h3 className="property-name">{item.nama}</h3>
                    <p className="property-location">{item.lokasi}</p>

                    {item.hargaJual && (
                      <p className="property-sale-price">
                        Rp {item.hargaJual}
                      </p>
                    )}

                    {item.hargaSewa && (
                      <p className="property-rent-price">
                        Sewa Rp {item.hargaSewa}
                      </p>
                    )}
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>

      <DetailProperti
        properti={pilihan}
        onClose={() => setPilihan(null)}
      />
    </section>
  );
}
