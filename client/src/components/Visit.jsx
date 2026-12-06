import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";

const emptyForm = {
  nama: "",
  whatsapp: "",
  properti: "",
  tanggal: "",
  waktu: "",
  pesan: "",
};

const POLA_WHATSAPP = /^(\+62|62|0)8[0-9]{8,12}$/;

function pad(n) {
  return String(n).padStart(2, "0");
}

function getToday() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function getNowTime() {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function cekNama(nilai) {
  const jumlahHuruf = (nilai.match(/\p{L}/gu) || []).length;

  if (!nilai.trim()) {
    return "Nama lengkap wajib diisi.";
  }

  if (jumlahHuruf < 3) {
    return "Nama minimal 3 huruf.";
  }

  return "";
}

function cekWhatsapp(nilai) {
  const nomor = nilai.replace(/[\s-]/g, "");

  if (!nomor) {
    return "Nomor WhatsApp wajib diisi.";
  }

  if (!POLA_WHATSAPP.test(nomor)) {
    return "Nomor tidak valid. Contoh: 0821 1231 3423.";
  }

  return "";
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
  const sudahMasuk = Boolean(localStorage.getItem("rk_token"));

  useEffect(() => {
    let isMounted = true;

    async function fetchProperties() {
      try {
        setLoadingProperties(true);

        const response = await apiRequest("/properti");

        if (isMounted) {
          const tersedia = (response.data || []).filter(
            (item) => item.status_ketersediaan === "tersedia"
          );
          setProperties(tersedia);
        }
      } catch (error) {
        if (isMounted) {
          setStatusType("error");
          setStatus(error.message || "Gagal mengambil daftar properti.");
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

  function handleBlur(e) {
    const { name, value } = e.target;
    let pesanError = "";

    if (name === "nama") {
      pesanError = cekNama(value);
    }

    if (name === "whatsapp") {
      pesanError = cekWhatsapp(value);
    }

    setErrors((prev) => ({
      ...prev,
      [name]: pesanError,
    }));
  }

  function validate() {
    const result = {};

    const errorNama = cekNama(form.nama);
    if (errorNama) {
      result.nama = errorNama;
    }

    const errorWhatsapp = cekWhatsapp(form.whatsapp);
    if (errorWhatsapp) {
      result.whatsapp = errorWhatsapp;
    }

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
    } else if (form.tanggal === today && form.waktu < getNowTime()) {
      result.waktu = "Waktu kunjungan sudah lewat.";
    }

    return result;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setStatus("");
    setStatusType("");

    if (!sudahMasuk) {
      setStatusType("error");
      setStatus("Silakan masuk terlebih dahulu sebelum mengajukan kunjungan.");
      return;
    }

    const result = validate();
    setErrors(result);

    if (Object.keys(result).length > 0) {
      setStatusType("error");
      setStatus("Periksa kembali kolom yang wajib diisi.");
      return;
    }

    const pesanLengkap = [
      `Nama: ${form.nama.trim()}`,
      `WhatsApp: ${form.whatsapp.trim()}`,
      form.pesan.trim(),
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      setLoadingSubmit(true);

      const response = await apiRequest("/kunjungan", {
        method: "POST",
        body: JSON.stringify({
          id_properti: Number(form.properti),
          tanggal_kunjungan: form.tanggal,
          waktu_kunjungan: form.waktu,
          pesan: pesanLengkap,
        }),
      });

      setStatusType("success");
      setStatus(response.message || "Permintaan kunjungan berhasil dikirim.");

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
          <p className="visit-eyebrow">Jadwalkan Kunjungan</p>

          <h2 className="visit-title">Jadwalkan Kunjungan Property</h2>

          <p className="visit-description">
            Isi formulir berikut untuk menjadwalkan kunjungan ke properti yang
            Anda minati. Tim kami akan segera memproses permintaan Anda.
          </p>

          <p className="visit-tagline">Rumah impian menantikan Anda</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="visit-form">
          {!sudahMasuk && (
            <p role="status" className="form-status form-failure">
              Anda perlu <Link to="/masuk">masuk</Link> terlebih dahulu untuk
              mengajukan kunjungan.
            </p>
          )}

          {status && (
            <p
              role={statusType === "error" ? "alert" : "status"}
              className={`form-status ${
                statusType === "success" ? "form-success" : "form-failure"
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
              onBlur={handleBlur}
              placeholder="Contoh: Budi Santoso"
              maxLength={100}
              aria-invalid={Boolean(errors.nama)}
              className={inputClass("nama")}
            />

            {errors.nama && <p className="form-error">{errors.nama}</p>}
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
              onBlur={handleBlur}
              placeholder="Contoh: 0812 3456 7890"
              maxLength={18}
              aria-invalid={Boolean(errors.whatsapp)}
              className={inputClass("whatsapp")}
            />

            {errors.whatsapp && <p className="form-error">{errors.whatsapp}</p>}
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
                <option key={property.id_properti} value={property.id_properti}>
                  {property.nama}
                </option>
              ))}
            </select>

            {errors.properti && <p className="form-error">{errors.properti}</p>}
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

            {errors.tanggal && <p className="form-error">{errors.tanggal}</p>}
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

            {errors.waktu && <p className="form-error">{errors.waktu}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="pesan" className="form-label">
              Pesan (Opsional)
            </label>

            <textarea
              id="pesan"
              name="pesan"
              rows="3"
              maxLength={300}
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
            {loadingSubmit ? "Mengirim Permintaan..." : "Kirim Permintaan"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Visit;