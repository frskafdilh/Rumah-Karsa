import { useCallback, useEffect, useState } from 'react'
import { gunakanOtentikasi } from '../../services/KonteksOtentikasi.jsx'
import { panggilApi } from '../../services/apiTransaksi.js'
import '../../styles/AdminKpr.css'

const AKSI_HALAMAN_KPR = ['menunggu_kpr', 'kpr_disetujui', 'kpr_ditolak', 'dibatalkan']

const LABEL_AKSI = {
  menunggu_kpr: 'Catat pengajuan ke bank',
  kpr_disetujui: 'Bank menyetujui',
  kpr_ditolak: 'Bank menolak',
  dibatalkan: 'Batalkan transaksi',
}

const OPSI_FILTER = [
  'menunggu_dp', 'dp_dibayar', 'menunggu_kpr',
  'kpr_disetujui', 'kpr_ditolak', 'lunas', 'dibatalkan',
]

const namaStatus = (s) => s.replaceAll('_', ' ')
const rupiah = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n))
const tanggal = (t) =>
  t ? new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'

export default function AdminKpr() {
  const { token } = gunakanOtentikasi()
  const [daftar, setDaftar] = useState([])
  const [filterStatus, setFilterStatus] = useState('')
  const [memuat, setMemuat] = useState(true)
  const [galat, setGalat] = useState('')
  const [aksi, setAksi] = useState(null) 
  const [catatan, setCatatan] = useState('')
  const [mengirim, setMengirim] = useState(false)

  const muat = useCallback(async () => {
    setMemuat(true)
    setGalat('')
    try {
      const qs = new URLSearchParams({ jenis_pelunasan: 'kpr' })
      if (filterStatus) qs.set('status', filterStatus)
      const data = await panggilApi(`/api/transaksi?${qs}`, { token })
      setDaftar(data)
    } catch (e) {
      setGalat(e.message)
    } finally {
      setMemuat(false)
    }
    }, [filterStatus, token])

  useEffect(() => { muat() }, [muat])

  function pilihAksi(trx, statusBaru) {
    setAksi({ trx, statusBaru })
    setCatatan('')
    setGalat('')
  }

  async function kirim() {
    setMengirim(true)
    setGalat('')
    try {
      const teks = catatan.trim()
      await panggilApi(`/api/transaksi/${aksi.trx.id_transaksi}/status`, {
        metode: 'PATCH',
        badan: {
          status_baru: aksi.statusBaru,
          ...(teks && aksi.statusBaru !== 'dibatalkan' ? { catatan: teks } : {}),
        },
        token,
      })
      setAksi(null)
      await muat()
    } catch (e) {
      setGalat(e.message)
    } finally {
      setMengirim(false)
    }
  }

  return (
    <>
      <h1 className="admin-judul">Status KPR</h1>
      <p className="admin-sub">Catat keputusan bank atas pengajuan KPR pelanggan.</p>

      <div className="kpr-filter">
        <label htmlFor="filter-status">Status</label>
        <select id="filter-status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">Semua</option>
          {OPSI_FILTER.map((s) => (
            <option key={s} value={s}>{namaStatus(s)}</option>
          ))}
        </select>
      </div>

      {galat && <p className="kpr-galat" role="alert">{galat}</p>}

      {aksi && (
        <div className="kpr-konfirmasi">
          <p>
            <strong>{LABEL_AKSI[aksi.statusBaru]}</strong> untuk {aksi.trx.kode} ({aksi.trx.properti.nama})?
          </p>
          {aksi.statusBaru === 'dibatalkan' ? (
            <p className="kpr-peringatan">
              Pembatalan tidak bisa diurungkan. Properti kembali tersedia bila tidak ada transaksi aktif lain.
            </p>
          ) : (
            <input
              type="text"
              maxLength={255}
              placeholder="Catatan (opsional)"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
          )}
          <div className="kpr-konfirmasi-aksi">
            <button onClick={kirim} disabled={mengirim}>{mengirim ? 'Menyimpan...' : 'Ya, simpan'}</button>
            <button onClick={() => setAksi(null)} disabled={mengirim}>Batal</button>
          </div>
        </div>
      )}

      {memuat ? (
        <p>Memuat...</p>
      ) : daftar.length === 0 ? (
        <p>Tidak ada transaksi KPR untuk filter ini.</p>
      ) : (
        <div className="kpr-gulir">
          <table className="kpr-tabel">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Pelanggan</th>
                <th>Properti</th>
                <th>Bank</th>
                <th>Nilai</th>
                <th>Status</th>
                <th>Keputusan bank</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((t) => (
                <tr key={t.id_transaksi}>
                  <td>{t.kode}</td>
                  <td>{t.pelanggan.nama}<br /><small>{t.pelanggan.email}</small></td>
                  <td>{t.properti.nama}</td>
                  <td>{t.bank?.nama_bank ?? '-'}</td>
                  <td>{rupiah(t.total_nilai)}</td>
                  <td>{namaStatus(t.status)}</td>
                  <td>
                    {tanggal(t.tanggal_keputusan_kpr ?? t.tanggal_pengajuan_kpr)}
                    {t.catatan_kpr && <><br /><small>{t.catatan_kpr}</small></>}
                  </td>
                  <td className="kpr-tombol">
                    {t.transisi_tersedia
                      .filter((s) => AKSI_HALAMAN_KPR.includes(s))
                      .map((s) => (
                        <button key={s} onClick={() => pilihAksi(t, s)}>{LABEL_AKSI[s]}</button>
                      ))}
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