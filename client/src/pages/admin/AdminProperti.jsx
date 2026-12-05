
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Image,
  RefreshCw,
  Upload,
} from "lucide-react";
import { gunakanOtentikasi } from "../../services/KonteksOtentikasi";
import "../../styles/AdminProperti.css";

const API = "/api";
const BATAS_FOTO = 5 * 1024 * 1024;

const formAwal = {
  nama: "",
  tipe_detail: "",
  id_tipe_properti: "",
  id_lokasi: "",
  id_agen: "",
  alamat: "",
  harga_jual: "",
  harga_sewa: "",
  dijual: true,
  disewakan: false,
  luas_tanah: "",
  luas_bangunan: "",
  kamar_tidur: "",
  kamar_mandi: "",
  deskripsi: "",
  fasilitas: "",
  foto: "",
};

const formatRupiah = (angka) => {
  if (angka === null || angka === undefined || angka === "") return "-";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka);
};

const formatAngka = (angka) =>
  angka === null || angka === undefined ? "" : angka;

const ubahAngka = (nilai) => (nilai === "" ? null : Number(nilai));

export default function AdminProperti() {
  const { token } = gunakanOtentikasi();

  const [properti, setProperti] = useState([]);
  const [tipeProperti, setTipeProperti] = useState([]);
  const [lokasi, setLokasi] = useState([]);
  const [form, setForm] = useState(formAwal);
  const [propertiDipilih, setPropertiDipilih] = useState(null);
  const [fotoFile, setFotoFile] = useState(null);
  const [fotoPreview, setFotoPreview] = useState("");
  const [sedangDrag, setSedangDrag] = useState(false);
  const [kataKunci, setKataKunci] = useState("");
  const [sedangMuat, setSedangMuat] = useState(true);
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [pesan, setPesan] = useState("");
  const [jenisPesan, setJenisPesan] = useState("");

  const tampilkanPesan = (teks, jenis) => {
    setPesan(teks);
    setJenisPesan(jenis);
  };

  const ambilData = async () => {
    setSedangMuat(true);

    try {
      const respons = await Promise.all([
        fetch(`${API}/properti`),
        fetch(`${API}/tipe-properti`),
        fetch(`${API}/lokasi`),
      ]);

      const data = await Promise.all(respons.map((res) => res.json()));

      respons.forEach((res, index) => {
        if (!res.ok) {
          throw new Error(
            data[index].message || "Gagal mengambil data properti"
          );
        }
      });

      const daftarProperti = await Promise.all(
        (data[0].data || []).map(async (item) => {
          const resFoto = await fetch(
            `${API}/properti/${item.id_properti}/foto`
          );
          const hasilFoto = await resFoto.json();

          return {
            ...item,
            foto: resFoto.ok
              ? hasilFoto.data?.map((foto) => foto.tautan) || []
              : [],
          };
        })
      );

      setProperti(daftarProperti);
      setTipeProperti(data[1].data || []);
      setLokasi(data[2].data || []);
    } catch (error) {
      tampilkanPesan(error.message, "error");
    } finally {
      setSedangMuat(false);
    }
  };

  useEffect(() => {
    ambilData();
  }, []);

  useEffect(() => {
    return () => {
      if (fotoPreview) URL.revokeObjectURL(fotoPreview);
    };
  }, [fotoPreview]);

  const ubahForm = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((sebelumnya) => ({
      ...sebelumnya,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const pilihFoto = (file) => {
    if (!file) return;

    if (
      !/\.(jpg|jpeg)$/i.test(file.name) ||
      file.type !== "image/jpeg"
    ) {
      tampilkanPesan("Foto harus berformat JPG atau JPEG.", "error");
      return;
    }

    if (file.size > BATAS_FOTO) {
      tampilkanPesan("Ukuran foto maksimal 5 MB.", "error");
      return;
    }

    setFotoFile(file);
    setFotoPreview(URL.createObjectURL(file));
    tampilkanPesan("", "");
  };

  const hapusPilihanFoto = () => {
    setFotoFile(null);
    setFotoPreview("");
  };

  const bukaTambah = () => {
    setPropertiDipilih(null);
    setForm(formAwal);
    hapusPilihanFoto();
    setModalTerbuka(true);
  };

  const bukaEdit = (item) => {
    setPropertiDipilih(item);
    hapusPilihanFoto();

    setForm({
      nama: item.nama || "",
      tipe_detail: item.tipe_detail || "",
      id_tipe_properti: item.id_tipe_properti || "",
      id_lokasi: item.id_lokasi || "",
      id_agen: formatAngka(item.id_agen),
      alamat: item.alamat || "",
      harga_jual: formatAngka(item.harga_jual),
      harga_sewa: formatAngka(item.harga_sewa),
      dijual: Boolean(item.dijual),
      disewakan: Boolean(item.disewakan),
      luas_tanah: formatAngka(item.luas_tanah),
      luas_bangunan: formatAngka(item.luas_bangunan),
      kamar_tidur: formatAngka(item.kamar_tidur),
      kamar_mandi: formatAngka(item.kamar_mandi),
      deskripsi: item.deskripsi || "",
      fasilitas: item.fasilitas || "",
      foto: (item.foto || []).join("\n"),
    });

    setModalTerbuka(true);
  };

  const unggahFoto = async (idProperti, file) => {
    const dataFoto = new FormData();
    dataFoto.append("foto", file);

    const response = await fetch(
      `${API}/properti/${idProperti}/foto`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: dataFoto,
      }
    );

    const hasil = await response.json();

    if (!response.ok) {
      throw new Error(hasil.message || "Gagal mengunggah foto");
    }
  };

  const simpanProperti = async (event) => {
    event.preventDefault();
    setSedangSimpan(true);

    const fotoUntukDiunggah = fotoFile;
    const foto = form.foto
      .split("\n")
      .map((url) => url.trim())
      .filter(Boolean);

    const body = {
      ...form,
      id_tipe_properti: Number(form.id_tipe_properti),
      id_lokasi: Number(form.id_lokasi),
      id_agen: ubahAngka(form.id_agen),
      harga_jual: ubahAngka(form.harga_jual),
      harga_sewa: ubahAngka(form.harga_sewa),
      luas_tanah: ubahAngka(form.luas_tanah),
      luas_bangunan: ubahAngka(form.luas_bangunan),
      kamar_tidur: ubahAngka(form.kamar_tidur),
      kamar_mandi: ubahAngka(form.kamar_mandi),
      foto,
    };

    try {
      const idLama = propertiDipilih?.id_properti;
      const response = await fetch(
        idLama ? `${API}/properti/${idLama}` : `${API}/properti`,
        {
          method: idLama ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        }
      );

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.message || "Gagal menyimpan properti");
      }

      const idProperti = idLama || hasil.data?.id_properti;

      let pesanSukses = idLama
        ? "Properti berhasil diperbarui"
        : "Properti berhasil ditambahkan";

      if (fotoUntukDiunggah && idProperti) {
        try {
          await unggahFoto(idProperti, fotoUntukDiunggah);
          pesanSukses += " dan foto berhasil diunggah";
        } catch (errorFoto) {
          tampilkanPesan(
            `Properti berhasil disimpan, tetapi foto gagal diunggah: ${errorFoto.message}`,
            "error"
          );
          setModalTerbuka(false);
          hapusPilihanFoto();
          await ambilData();
          return;
        }
      }

      setModalTerbuka(false);
      hapusPilihanFoto();
      tampilkanPesan(pesanSukses, "success");
      await ambilData();
    } catch (error) {
      tampilkanPesan(error.message, "error");
    } finally {
      setSedangSimpan(false);
    }
  };

  const hapusProperti = async (item) => {
    if (!window.confirm(`Apakah kamu yakin ingin menghapus ${item.nama}?`)) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/properti/${item.id_properti}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.message || "Gagal menghapus properti");
      }

      tampilkanPesan("Properti berhasil dihapus", "success");
      await ambilData();
    } catch (error) {
      tampilkanPesan(error.message, "error");
    }
  };

  const propertiTersaring = properti.filter((item) => {
    const kata = kataKunci.toLowerCase();

    return (
      item.nama?.toLowerCase().includes(kata) ||
      item.kota?.toLowerCase().includes(kata) ||
      item.nama_tipe?.toLowerCase().includes(kata)
    );
  });

  const inputAngka = [
    ["harga_jual", "Harga Jual"],
    ["harga_sewa", "Harga Sewa"],
    ["luas_tanah", "Luas Tanah (m²)"],
    ["luas_bangunan", "Luas Bangunan (m²)"],
    ["kamar_tidur", "Kamar Tidur"],
    ["kamar_mandi", "Kamar Mandi"],
  ];

  return (
    <div className="admin-properti">
      <div className="admin-properti-header">
        <div>
          <h1 className="admin-judul">Kelola Properti</h1>
          <p className="admin-sub">
            Tambah, edit, dan kelola data properti Rumah-Karsa.
          </p>
        </div>

        <button className="properti-tombol utama" onClick={bukaTambah}>
          <Plus size={18} />
          Tambah Properti
        </button>
      </div>

      {pesan && (
        <div className={`properti-pesan ${jenisPesan}`}>
          <span>{pesan}</span>
          <button onClick={() => setPesan("")}>
            <X size={18} />
          </button>
        </div>
      )}

      <div className="properti-ringkasan">
        <div className="admin-kartu">
          <span>Total Properti Aktif</span>
          <strong>{properti.length}</strong>
        </div>
      </div>

      <div className="properti-daftar">
        <div className="properti-daftar-header">
          <div>
            <h2>Daftar Properti</h2>
            <p>Kelola informasi properti yang tersedia.</p>
          </div>

          <div className="properti-pencarian">
            <Search size={18} />
            <input
              placeholder="Cari nama atau lokasi..."
              value={kataKunci}
              onChange={(event) => setKataKunci(event.target.value)}
            />
          </div>
        </div>

        {sedangMuat ? (
          <div className="properti-kosong">
            <RefreshCw className="properti-memuat" size={24} />
            <p>Memuat data properti...</p>
          </div>
        ) : propertiTersaring.length === 0 ? (
          <div className="properti-kosong">
            <Image size={32} />
            <p>Belum ada properti yang ditemukan.</p>
          </div>
        ) : (
          <div className="properti-tabel-wrapper">
            <table className="properti-tabel">
              <thead>
                <tr>
                  <th>Properti</th>
                  <th>Tipe</th>
                  <th>Lokasi</th>
                  <th>Harga Jual</th>
                  <th>Harga Sewa</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {propertiTersaring.map((item) => (
                  <tr key={item.id_properti}>
                    <td>
                      <div className="properti-identitas">
                        {item.foto?.[0] ? (
                          <img src={item.foto[0]} alt={item.nama} />
                        ) : (
                          <div className="properti-foto-kosong">
                            <Image size={20} />
                          </div>
                        )}

                        <div>
                          <strong>{item.nama}</strong>
                          <span>ID: {item.id_properti}</span>
                        </div>
                      </div>
                    </td>

                    <td>{item.nama_tipe || "-"}</td>
                    <td>
                      {item.kota || "-"}
                      <span className="properti-provinsi">
                        {item.provinsi || ""}
                      </span>
                    </td>
                    <td>{formatRupiah(item.harga_jual)}</td>
                    <td>{formatRupiah(item.harga_sewa)}</td>

                    <td>
                      <span
                        className={`properti-status ${
                          item.status_ketersediaan || "tersedia"
                        }`}
                      >
                        {item.status_ketersediaan || "tersedia"}
                      </span>
                    </td>

                    <td>
                      <div className="properti-aksi">
                        <button
                          className="properti-aksi-edit"
                          title="Edit properti"
                          onClick={() => bukaEdit(item)}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          className="properti-aksi-hapus"
                          title="Hapus properti"
                          onClick={() => hapusProperti(item)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalTerbuka && (
        <div
          className="properti-modal-latar"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !sedangSimpan) {
              setModalTerbuka(false);
            }
          }}
        >
          <div className="properti-modal">
            <div className="properti-modal-header">
              <div>
                <h2>
                  {propertiDipilih ? "Edit Properti" : "Tambah Properti"}
                </h2>
                <p>Lengkapi informasi properti di bawah ini.</p>
              </div>

              <button
                type="button"
                onClick={() => setModalTerbuka(false)}
                disabled={sedangSimpan}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={simpanProperti}>
              <div className="properti-form-grid">
                <label>
                  Nama Properti *
                  <input
                    name="nama"
                    value={form.nama}
                    onChange={ubahForm}
                    required
                  />
                </label>

                <label>
                  Tipe Properti *
                  <select
                    name="id_tipe_properti"
                    value={form.id_tipe_properti}
                    onChange={ubahForm}
                    required
                  >
                    <option value="">Pilih tipe properti</option>
                    {tipeProperti.map((item) => (
                      <option
                        key={item.id_tipe_properti}
                        value={item.id_tipe_properti}
                      >
                        {item.nama_tipe}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Detail Tipe
                  <input
                    name="tipe_detail"
                    value={form.tipe_detail}
                    onChange={ubahForm}
                    placeholder="Contoh: Type 45"
                  />
                </label>

                <label>
                  Lokasi *
                  <select
                    name="id_lokasi"
                    value={form.id_lokasi}
                    onChange={ubahForm}
                    required
                  >
                    <option value="">Pilih lokasi</option>
                    {lokasi.map((item) => (
                      <option key={item.id_lokasi} value={item.id_lokasi}>
                        {item.kota}, {item.provinsi}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  ID Agen
                  <input
                    type="number"
                    name="id_agen"
                    value={form.id_agen}
                    onChange={ubahForm}
                    min="1"
                  />
                </label>

                <label className="properti-form-lebar">
                  Alamat
                  <input
                    name="alamat"
                    value={form.alamat}
                    onChange={ubahForm}
                  />
                </label>

                {inputAngka.map(([nama, label]) => (
                  <label key={nama}>
                    {label}
                    <input
                      type="number"
                      name={nama}
                      value={form[nama]}
                      onChange={ubahForm}
                      min="0"
                    />
                  </label>
                ))}

                <label className="properti-form-lebar">
                  Deskripsi
                  <textarea
                    name="deskripsi"
                    value={form.deskripsi}
                    onChange={ubahForm}
                    rows="3"
                  />
                </label>

                <label className="properti-form-lebar">
                  Fasilitas
                  <textarea
                    name="fasilitas"
                    value={form.fasilitas}
                    onChange={ubahForm}
                    rows="2"
                    placeholder="Tuliskan fasilitas properti"
                  />
                </label>

                <label className="properti-form-lebar">
                  Tautan Foto
                  <textarea
                    name="foto"
                    value={form.foto}
                    onChange={ubahForm}
                    rows="3"
                    placeholder="Masukkan satu URL foto pada setiap baris"
                  />
                  <span className="properti-bantuan">
                    Gunakan URL gambar. Pisahkan setiap foto dengan baris baru.
                  </span>
                </label>

                <div className="properti-form-lebar">
                  <label>Unggah Foto</label>

                  {fotoPreview ? (
                    <div className="properti-upload-preview">
                      <img src={fotoPreview} alt="Preview foto properti" />
                      <button
                        type="button"
                        onClick={hapusPilihanFoto}
                        disabled={sedangSimpan}
                      >
                        <X size={16} />
                        Hapus pilihan
                      </button>
                    </div>
                  ) : propertiDipilih?.foto?.[0] ? (
                    <div className="properti-upload-preview">
                      <img
                        src={propertiDipilih.foto[0]}
                        alt={propertiDipilih.nama}
                      />
                      <span>Foto saat ini</span>
                    </div>
                  ) : null}

                  <label
                    className={`properti-upload-area ${
                      sedangDrag ? "sedang-drag" : ""
                    }`}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setSedangDrag(true);
                    }}
                    onDragLeave={() => setSedangDrag(false)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setSedangDrag(false);
                      pilihFoto(event.dataTransfer.files?.[0]);
                    }}
                  >
                    <Upload size={24} />
                    <span>Pilih atau tarik foto ke sini</span>
                    <small>Format JPG/JPEG, maksimal 5 MB</small>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,image/jpeg"
                      disabled={sedangSimpan}
                      onChange={(event) => {
                        pilihFoto(event.target.files?.[0]);
                        event.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <div className="properti-form-lebar properti-pilihan">
                  <label>
                    <input
                      type="checkbox"
                      name="dijual"
                      checked={form.dijual}
                      onChange={ubahForm}
                    />
                    Properti dijual
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      name="disewakan"
                      checked={form.disewakan}
                      onChange={ubahForm}
                    />
                    Properti disewakan
                  </label>
                </div>
              </div>

              <div className="properti-modal-footer">
                <button
                  type="button"
                  className="properti-tombol sekunder"
                  onClick={() => setModalTerbuka(false)}
                  disabled={sedangSimpan}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="properti-tombol utama"
                  disabled={sedangSimpan}
                >
                  {sedangSimpan ? "Menyimpan..." : "Simpan Properti"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
