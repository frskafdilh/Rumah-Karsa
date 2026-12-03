import { useState } from "react";

const BUNGA_TAHUNAN = 8;

const DP_MAKSIMAL = 90;

const PILIHAN_TENOR = [60, 120, 180, 240, 300, 360];

const MAKS_DIGIT_HARGA = 13;

const formatAngka = (angka) => new Intl.NumberFormat("id-ID").format(angka);

const hanyaAngka = (teks) => teks.replace(/\D/g, "");

const formatRupiah = (angka) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka);

function hitungCicilan(pokok, bungaTahunan, bulan) {
  const i = bungaTahunan / 12 / 100;
  if (i === 0) return pokok / bulan;

  return (pokok * i) / (1 - Math.pow(1 + i, -bulan))
}

function Calculator() {
  const [harga, setHarga] = useState("");
  const [dpPersen, setDpPersen] = useState("");
  const [tenor, setTenor] = useState("");
  const [error, setError] = useState("");
  const [hasil, setHasil] = useState(null);

  const hargaAngka = Number(harga) || 0;

  const dpRupiah = Math.round(
    (hargaAngka * (Number(dpPersen) || 0)) / 100
  );

  function resetHasil() {
    setHasil(null);
    setError("");
  }

  function handleHargaChange(event) {
    setHarga(hanyaAngka(event.target.value).slice(0, MAKS_DIGIT_HARGA))
    resetHasil()
  }

  function handleDpPersenChange(event) {
    const nilaiDP = hanyaAngka(event.target.value);
    resetHasil()
    if (nilaiDP === "") {
      setDpPersen("");
      return;
    }
    setDpPersen(String(Math.min(Number(nilaiDP), DP_MAKSIMAL)))
  }

  function handleTenorChange(event) {
    setTenor(event.target.value);
    resetHasil();
  }

  function tampilkanError(pesan) {
    setHasil(null);
    setError(pesan);
  }

  function handleHitung(event) {
    event.preventDefault();
    if (hargaAngka <= 0) {
      return tampilkanError( "Masukkan harga properti lebih dari Rp 0.")
    }
    if (!tenor) {
      return tampilkanError("Pilih jumlah bulan cicilan terlebih dahulu.")
    }
    const pokok = hargaAngka - dpRupiah;
    if (pokok <= 0) {
      return tampilkanError("Uang muka harus lebih kecil dari harga properti.")
    }

    const bulan = Number(tenor);
    const cicilanPerBulan = Math.round(hitungCicilan(pokok, BUNGA_TAHUNAN, bulan))
    const totalPembayaran = cicilanPerBulan * bulan;

    setError("");
    setHasil({
      cicilanPerBulan,
      totalPembayaran,
      pokok,
      totalBunga: totalPembayaran - pokok,
    })
  }

  return (
    <section
      id="calculator"
      aria-labelledby="calculator-title"
      className="calculator-section"
    >
      <div className="calculator-container">
        <div className="calculator-heading">
          <span className="calculator-label">
            SIMULASI KPR
          </span>
          <h2 id="calculator-title" className="calculator-title">
            Hitung Estimasi Cicilan KPR Anda
          </h2>
        </div>

        <div className="calculator-content">
          <form onSubmit={handleHitung} noValidate className="calculator-form">
            <div className="calculator-field">
              <label
                htmlFor="harga"
                className="calculator-field-label">
                Harga Properti (Rp)
              </label>
              <input
                id="harga"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Contoh: 500.000.000"
                value={harga ? formatAngka(harga) : ""}
                onChange={handleHargaChange}
                className="calculator-input"
              />
            </div>

            <div className="calculator-field">
              <p className="calculator-field-label">Uang Muka (DP)</p>
              <div className="calculator-dp-group">
                <div className="calculator-dp-percent">
                  <label htmlFor="dp-persen" className="visually-hidden">
                    DP dalam persen
                  </label>
                  <input
                    id="dp-persen"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="20"
                    value={dpPersen}
                    onChange={handleDpPersenChange}
                    className="calculator-input calculator-input-percent"
                  />
                  <span
                    aria-hidden="true"
                    className="calculator-percent-symbol"
                  >
                    %
                  </span>
                </div>
                <div>
                  <label htmlFor="dp-rupiah" className="visually-hidden">
                    DP dalam rupiah
                  </label>
                  <input
                    id="dp-rupiah"
                    type="text"
                    readOnly
                    placeholder="Terisi otomatis"
                    value={
                      dpRupiah
                        ? `Rp ${formatAngka(dpRupiah)}`
                        : ""
                    }
                    className="calculator-input calculator-input-readonly"
                  />
                </div>
              </div>
              <p className="calculator-helper">
                Maksimal {DP_MAKSIMAL}%, disarankan minimal 20%.
              </p>
            </div>

            <div className="calculator-field">
              <label
                htmlFor="tenor"
                className="calculator-field-label"
              >
                Jumlah Bulan Cicilan
              </label>

              <select
                id="tenor"
                value={tenor}
                onChange={handleTenorChange}
                className="calculator-input calculator-select"
              >
                <option value="">
                  Pilih jumlah bulan
                </option>

                {PILIHAN_TENOR.map((bulan) => (
                  <option key={bulan} value={bulan}>
                    {bulan} bulan ({bulan / 12} tahun)
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <p role="alert" className="calculator-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-primary calculator-submit"
            >
              Hitung Cicilan
            </button>
          </form>

          <div
            aria-live="polite"
            className="calculator-result"
          >
            <h3 className="calculator-result-title">
              Hasil Simulasi
            </h3>

            <dl className="calculator-result-list">
              <div>
                <dt className="calculator-result-label">
                  Cicilan per Bulan
                </dt>

                <dd className="calculator-monthly-value">
                  {formatRupiah(
                    hasil ? hasil.cicilanPerBulan : 0
                  )}
                </dd>
              </div>

              <div className="calculator-result-divider">
                <dt className="calculator-result-label">
                  Total Pembayaran
                </dt>

                <dd className="calculator-total-value">
                  {formatRupiah(
                    hasil ? hasil.totalPembayaran : 0
                  )}
                </dd>
              </div>

              <div className="calculator-detail-list">
                <div className="calculator-detail-row">
                  <dt className="calculator-result-label">
                    Pokok Pinjaman
                  </dt>

                  <dd className="calculator-detail-value">
                    {formatRupiah(hasil ? hasil.pokok : 0)}
                  </dd>
                </div>

                <div className="calculator-detail-row">
                  <dt className="calculator-result-label">
                    Total Bunga
                  </dt>

                  <dd className="calculator-detail-value">
                    {formatRupiah(
                      hasil ? hasil.totalBunga : 0
                    )}
                  </dd>
                </div>
              </div>
            </dl>

            <p className="calculator-disclaimer">
              Perhitungan memakai asumsi bunga tetap{" "}
              {BUNGA_TAHUNAN}% per tahun. Hasil hanya estimasi
              dan dapat berubah sesuai ketentuan bank.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Calculator;
