import { useEffect } from "react";
import { Link } from "react-router-dom";

function formatStatus(status) {
  if (status === "tersedia") return "Tersedia";
  if (status === "dipesan") return "Dipesan";
  if (status === "terjual") return "Terjual";
  return "Belum diketahui";
}

export default function DetailProperti({ properti, onClose }) {
  useEffect(() => {
    if (!properti) return;

    const overflowSebelumnya = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function tutupModal(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", tutupModal);

    return () => {
      document.body.style.overflow = overflowSebelumnya;
      window.removeEventListener("keydown", tutupModal);
    };
  }, [properti, onClose]);

  if (!properti) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-image-col">
          <h3 className="modal-image-heading">Detail Properti</h3>

          <div className="modal-image-wrap">
            {properti.gambar && (
              <img
                src={properti.gambar}
                alt={properti.nama}
                className="modal-image"
              />
            )}
          </div>
        </div>

        <div className="modal-info-col">
          <div className="modal-header">
            <div className="modal-badges">
              <span className="modal-badge">{properti.tipe}</span>

              <span className="modal-badge">
                {properti.status.join(" & ")}
              </span>

              <span
                className={`modal-badge availability-${properti.ketersediaan}`}
              >
                {formatStatus(properti.ketersediaan)}
              </span>
            </div>

            <button
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Tutup detail properti"
            >
              ×
            </button>
          </div>

          <h3 className="modal-title">{properti.nama}</h3>
          <p className="modal-location">{properti.lokasi}</p>

          {(properti.hargaJual || properti.hargaSewa) && (
            <div className="modal-prices">
              {properti.hargaJual && (
                <p className="modal-sale-price">
                  Rp {properti.hargaJual}
                </p>
              )}

              {properti.hargaSewa && (
                <p className="modal-rent-price">
                  Sewa Rp {properti.hargaSewa}
                </p>
              )}
            </div>
          )}

          <div className="modal-spec-grid">
            <div className="modal-spec-item">
              <p className="spec-label">Kamar Tidur</p>
              <p className="spec-value">{properti.kamarTidur}</p>
            </div>

            <div className="modal-spec-item">
              <p className="spec-label">Kamar Mandi</p>
              <p className="spec-value">{properti.kamarMandi}</p>
            </div>

            <div className="modal-spec-item">
              <p className="spec-label">Luas Tanah</p>
              <p className="spec-value">{properti.luasTanah}</p>
            </div>

            <div className="modal-spec-item">
              <p className="spec-label">Luas Bangunan</p>
              <p className="spec-value">{properti.luasBangunan}</p>
            </div>
          </div>

          {properti.deskripsi && (
            <div className="modal-section">
              <h4>Deskripsi</h4>
              <p className="modal-description">{properti.deskripsi}</p>
            </div>
          )}

          {properti.fasilitas.length > 0 && (
            <div className="modal-section">
              <h4>Fasilitas</h4>
              <ul className="modal-facilities">
                {properti.fasilitas.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="modal-actions">
            {properti.ketersediaan === "tersedia" && (
                <Link
                to={`/pemesanan/${properti.id}`}
                className="modal-action-primary"
                >
                Ajukan Pembelian
                </Link>
            )}

            <a
                href="#calculator"
                className="modal-action-secondary"
                onClick={onClose}
            >
                Simulasi Cicilan
            </a>

            <a
                href="#visit"
                className="modal-action-secondary"
                onClick={onClose}
            >
                Jadwalkan Kunjungan
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
