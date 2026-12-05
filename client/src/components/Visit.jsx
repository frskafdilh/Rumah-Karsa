
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

const emptyForm = {
  nama: "",
  whatsapp: "",
  properti: "",
  tanggal: "",
  waktu: "",
  pesan: "",
};

function getToday() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function Visit() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");
  const [statusType, setStatusType] = useState("");
  const [properties, setProperties] = useState([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const today = getToday();

  // Mengambil daftar properti dari database
  useEffect(() => {
    let isMounted = true;

    async function fetchProperties() {
      try {
        setLoadingProperties(true);

        const response = await apiRequest("/properti");

        if (isMounted) {
          setProperties(response.data || []);
        }
      } catch (error) {
        if (isMounted) {
          setStatusType("error");
          setStatus(
            error.message || "Gagal mengambil daftar properti."
          );
        }
      } finally {
        if (isMounted) {
          setLoadingProperties(false);
        }
      }
    }

    fetchProperties();

    return () => {
      isMounted = false;
    };
  }, []);

  function inputClass(name) {
    return `form-input ${errors[name] ? "has-error" : ""}`;
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setStatus("");
    setStatusType("");
  }

  function validate() {
    const result = {};

    if (!form.properti) {
      result.properti = "Pilih salah satu properti.";
    }

    if (!form.tanggal) {
      result.tanggal = "Tanggal kunjungan wajib diisi.";
    } else if (form.tanggal < today) {
      result.tanggal = "Tanggal tidak boleh sebelum hari ini.";
    }

    if (!form.waktu) {
      result.waktu = "Waktu kunjungan wajib diisi.";
    }

    return result;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setStatus("");
    setStatusType("");

    const result = validate();
    setErrors(result);

    if (Object.keys(result).length > 0) {
      setStatusType("error");
      setStatus(
        "Periksa kembali kolom yang wajib diisi."
      );
      return;
    }

    // Endpoint kunjungan membutuhkan token login
    const token = localStorage.getItem("rk_token");

    if (!token) {
      setStatusType("error");
      setStatus(
        "Silakan login terlebih dahulu sebelum mengajukan kunjungan."
      );
      return;
    }

    try {
      setLoadingSubmit(true);

      const response = await apiRequest("/kunjungan", {
        method: "POST",
        body: JSON.stringify({
          id_properti: Number(form.properti),
          tanggal_kunjungan: form.tanggal,
          waktu_kunjungan: form.waktu,
          pesan: form.pesan.trim(),
        }),
      });

      setStatusType("success");
      setStatus(
        response.message ||
          "Permintaan kunjungan berhasil dikirim."
      );

      setForm(emptyForm);
      setErrors({});
    } catch (error) {
      setStatusType("error");
      setStatus(
        error.message ||
          "Permintaan kunjungan gagal dikirim. Silakan coba kembali."
      );
    } finally {
      setLoadingSubmit(false);
    }
  }

  return (
    <section id="visit" className="visit-section">
      <div className="visit-container">
        <div className="visit-heading">
          <p className="visit-eyebrow">
            Jadwalkan Kunjungan
          </p>

          <h2 className="visit-title">
            Jadwalkan Kunjungan Property
          </h2>

          <p className="visit-description">
            Isi formulir berikut untuk menjadwalkan kunjungan ke properti
            yang Anda minati. Tim kami akan segera memproses permintaan Anda.
          </p>

          <p className="visit-tagline">
            Rumah impian menantikan Anda
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="visit-form"
        >
          {status && (
            <p
              role={statusType === "error" ? "alert" : "status"}
              className={`form-status ${
                statusType === "success"
                  ? "form-success"
                  : "form-failure"
              }`}
            >
              {status}
            </p>
          )}

          <div className="form-group">
            <label htmlFor="nama" className="form-label">
              Nama Lengkap
            </label>

            <input
              id="nama"
              name="nama"
              type="text"
              value={form.nama}
              onChange={handleChange}
              placeholder="Contoh: Budi Santoso"
              className={inputClass("nama")}
            />
          </div>

          <div className="form-group">
            <label htmlFor="whatsapp" className="form-label">
              Nomor WhatsApp
            </label>

            <input
              id="whatsapp"
              name="whatsapp"
              type="tel"
              value={form.whatsapp}
              onChange={handleChange}
              placeholder="Contoh: 0812 3456 7890"
              className={inputClass("whatsapp")}
            />
          </div>

          <div className="form-group">
            <label htmlFor="properti" className="form-label">
              Properti yang Diminati
            </label>

            <select
              id="properti"
              name="properti"
              value={form.properti}
              onChange={handleChange}
              aria-invalid={Boolean(errors.properti)}
              className={inputClass("properti")}
              disabled={loadingProperties || properties.length === 0}
            >
              <option value="">
                {loadingProperties
                  ? "Memuat daftar properti..."
                  : properties.length === 0
                    ? "Belum ada properti tersedia"
                    : "Pilih properti"}
              </option>

              {properties.map((property) => (
                <option
                  key={property.id_properti}
                  value={property.id_properti}
                >
                  {property.nama}
                </option>
              ))}
            </select>

            {errors.properti && (
              <p className="form-error">
                {errors.properti}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="tanggal" className="form-label">
              Tanggal Kunjungan
            </label>

            <input
              id="tanggal"
              name="tanggal"
              type="date"
              min={today}
              value={form.tanggal}
              onChange={handleChange}
              aria-invalid={Boolean(errors.tanggal)}
              className={inputClass("tanggal")}
            />

            {errors.tanggal && (
              <p className="form-error">
                {errors.tanggal}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="waktu" className="form-label">
              Waktu Kunjungan
            </label>

            <input
              id="waktu"
              name="waktu"
              type="time"
              value={form.waktu}
              onChange={handleChange}
              aria-invalid={Boolean(errors.waktu)}
              className={inputClass("waktu")}
            />

            {errors.waktu && (
              <p className="form-error">
                {errors.waktu}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="pesan" className="form-label">
              Pesan (Opsional)
            </label>

            <textarea
              id="pesan"
              name="pesan"
              rows="3"
              value={form.pesan}
              onChange={handleChange}
              placeholder="Tulis pesan Anda..."
              className={inputClass("pesan")}
            />
          </div>

          <button
            type="submit"
            className="btn-primary form-submit"
            disabled={loadingSubmit || loadingProperties}
          >
            {loadingSubmit
              ? "Mengirim Permintaan..."
              : "Kirim Permintaan"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Visit;