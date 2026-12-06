import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";

const DAFTAR_STATUS = ["tertunda", "dikonfirmasi", "selesai", "dibatalkan"];

export default function AdminKunjungan() {
  const [daftar, setDaftar] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");
  const [idDiproses, setIdDiproses] = useState(null);

  async function muatData() {
    try {
      const hasil = await apiRequest("/kunjungan");
      setDaftar(Array.isArray(hasil) ? hasil : hasil.data || []);
      setGalat("");
    } catch (error) {
      setGalat(error.message);
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    muatData();
  }, []);

  async function ubahStatus(id, status) {
    setIdDiproses(id);
    try {
      await apiRequest(`/kunjungan/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await muatData();
    } catch (error) {
      setGalat(error.message);
    } finally {
      setIdDiproses(null);
    }
  }

  return (
    <>
      <h1 className="admin-judul">Kunjungan</h1>
      <p className="admin-sub">Kelola permintaan kunjungan properti dari pelanggan.</p>

      {galat && <p style={{ color: "#b91c1c" }}>{galat}</p>}
      {memuat && <p>Memuat data...</p>}
      {!memuat && daftar.length === 0 && !galat && <p>Belum ada permintaan kunjungan.</p>}

      {daftar.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left" }}>
                <th style={{ padding: 8 }}>Pelanggan</th>
                <th style={{ padding: 8 }}>Properti</th>
                <th style={{ padding: 8 }}>Tanggal</th>
                <th style={{ padding: 8 }}>Waktu</th>
                <th style={{ padding: 8 }}>Pesan</th>
                <th style={{ padding: 8 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((item) => (
                <tr key={item.id_kunjungan} style={{ borderTop: "1px solid #ddd" }}>
                  <td style={{ padding: 8 }}>{item.nama_pengguna}</td>
                  <td style={{ padding: 8 }}>{item.nama_properti}</td>
                  <td style={{ padding: 8 }}>{item.tanggal_kunjungan}</td>
                  <td style={{ padding: 8 }}>{item.waktu_kunjungan?.slice(0, 5)}</td>
                  <td style={{ padding: 8 }}>{item.pesan || "-"}</td>
                  <td style={{ padding: 8 }}>
                    <select
                      value={item.status}
                      disabled={idDiproses === item.id_kunjungan}
                      onChange={(e) => ubahStatus(item.id_kunjungan, e.target.value)}
                    >
                      {DAFTAR_STATUS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}