import { useState } from "react";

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

  const today = getToday();

  function inputClass(name) {
    return `form-input ${errors[name] ? "has-error" : ""}`;
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setStatus("");
  }

  function validate() {
    const result = {};

    if (!form.nama.trim()) {
      result.nama = "Nama wajib diisi.";
    } else if (form.nama.trim().length < 3) {
      result.nama = "Nama minimal 3 karakter.";
    }

    const nomor = form.whatsapp.replace(/[\s-]/g, "");

    if (!nomor) {
      result.whatsapp = "Nomor WhatsApp wajib diisi.";
    } else if (!/^(\+62|62|0)8\d{8,11}$/.test(nomor)) {
      result.whatsapp =
        "Format nomor tidak sesuai. Contoh: 0812 3456 7890.";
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
    }

    return result;
  }

  function handleSubmit(e) {
    e.preventDefault();

    const result = validate();
    setErrors(result);

    if (Object.keys(result).length > 0) {
      setStatus("error");
      return;
    }

    setStatus("success");
    setForm(emptyForm);
  }

  return (
    <section id="visit" className="visit-section">
      <div className="visit-container">
        <div className="visit-heading">
          <p className="visit-eyebrow">Jadwalkan Kunjungan</p>

          <h2 className="visit-title">
            Jadwalkan Kunjungan Property
          </h2>

          <p className="visit-description">
            Isi formulir berikut untuk menjadwalkan kunjungan ke properti
            yang Anda minati. Tim kami akan segera menghubungi Anda.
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
          {status === "success" && (
            <p role="status" className="form-status form-success">
              Permintaan kunjungan berhasil dikirim. Tim kami akan segera
              menghubungi Anda lewat WhatsApp.
            </p>
          )}

          {status === "error" && (
            <p role="alert" className="form-status form-failure">
              Permintaan belum terkirim. Periksa kembali kolom yang ditandai.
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
              aria-invalid={Boolean(errors.nama)}
              className={inputClass("nama")}
            />

            {errors.nama && (
              <p className="form-error">{errors.nama}</p>
            )}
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
              aria-invalid={Boolean(errors.whatsapp)}
              className={inputClass("whatsapp")}
            />

            {errors.whatsapp && (
              <p className="form-error">{errors.whatsapp}</p>
            )}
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
            >
              <option value="Medan Residence">Medan Residence</option>
              <option value="The Horizon Residences">
                The Horizon Residences
              </option>
              <option value="The Skyline Loft Residence">
                The Skyline Loft Residence
              </option>
              <option value="The Skyline Premium Residence">
                The Skyline Premium Residence
              </option>
              <option value="Cluster Atria Modern">
                Cluster Atria Modern
              </option>
              <option value="The Prestige Cluster Home">
                The Prestige Cluster Home
              </option>
              <option value="BHG Minimalist Residence">
                BHG Minimalist Residence
              </option>
              <option value="The Paddy View Villa">
                The Paddy View Villa
              </option>
              <option value="The Oak Home">The Oak Home</option>
              <option value="The Tropical Haven">
                The Tropical Haven
              </option>
              <option value="The Nordic House">
                The Nordic House
              </option>
              <option value="Griya Asri Type 45">
                Griya Asri Type 45
              </option>
            </select>

            {errors.properti && (
              <p className="form-error">{errors.properti}</p>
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
              <p className="form-error">{errors.tanggal}</p>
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
              <p className="form-error">{errors.waktu}</p>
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

          <button type="submit" className="btn-primary form-submit">
            Kirim Permintaan
          </button>
        </form>
      </div>
    </section>
  );
}

export default Visit;