import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, Eye, EyeOff, Leaf } from 'lucide-react'
import { gunakanOtentikasi } from '../services/KonteksOtentikasi'
import logoImg from '../assets/logo.png'
import heroImg from '../assets/hero.png'
import '../styles/Daftar.css'

export default function Daftar() {
  const { fungsiDaftar } = gunakanOtentikasi()
  const arahkan = useNavigate()

  const [nama, setNama] = useState('')
  const [surel, setSurel] = useState('')
  const [kataSandi, setKataSandi] = useState('')
  const [konfirmasiSandi, setKonfirmasiSandi] = useState('')
  const [role, setRole] = useState('pelanggan')
  const [tampilkanSandi, setTampilkanSandi] = useState(false)
  const [sedangMuat, setSedangMuat] = useState(false)
  const [pesanGalat, setPesanGalat] = useState('')

  async function kirimForm(e) {
    e.preventDefault()
    setPesanGalat('')

    if (!nama || !surel || !kataSandi || !konfirmasiSandi) {
      setPesanGalat('Semua kolom wajib diisi ya!')
      return
    }

    if (kataSandi !== konfirmasiSandi) {
      setPesanGalat('Password dan konfirmasi password gak sama!')
      return
    }

    setSedangMuat(true)
    try {
      await fungsiDaftar(surel, kataSandi, nama)
      arahkan('/masuk')
    } catch (err) {
      setPesanGalat(err.message || 'Gagal daftar. Coba lagi nanti.')
    } finally {
      setSedangMuat(false)
    }
  }

  return (
    <div className="daftar-halaman">
      <Leaf className="daftar-daun daftar-daun-kiri" size={220} />
      <Leaf className="daftar-daun daftar-daun-kanan" size={200} />

      <header className="daftar-header">
        <div className="daftar-header-logo">
          <img src={logoImg} alt="Logo" className="daftar-logo-img" />
          <span>Rumah Karsa</span>
        </div>
      </header>

      <main className="daftar-main">
        <div className="daftar-kotak">
          <section className="daftar-kiri">
            <img
              src={heroImg}
              alt="Rumah Mewah"
              className="daftar-kiri-gambar"
            />
            <div className="daftar-kiri-overlay" />
            <div className="daftar-kiri-isi">
              <div className="daftar-kiri-brand">
                <img src={logoImg} alt="Logo" className="daftar-kiri-logo" />
                <span>Rumah Karsa</span>
              </div>

              <div>
                <p className="daftar-eyebrow">RUMAH KARSA</p>
                <h1 className="daftar-judul-utama">
                  Bergabunglah Bersama<br />Kami Hari Ini
                </h1>
                <p className="daftar-subjudul">
                  Ciptakan akun dan mulai perjalanan menemukan properti
                  impian Anda bersama Rumah Karsa.
                </p>
              </div>

              <div className="daftar-badge">
                <div className="daftar-badge-item">
                  <span className="daftar-titik daftar-titik-emas" />
                  Gratis & Mudah
                </div>
                <div className="daftar-badge-pemisah" />
                <div className="daftar-badge-item">
                  <span className="daftar-titik daftar-titik-outline" />
                  Akses Eksklusif
                </div>
                <div className="daftar-badge-pemisah" />
                <div className="daftar-badge-item">
                  <span className="daftar-titik daftar-titik-coklat" />
                  Dukungan Penuh
                </div>
              </div>
            </div>
          </section>

          <section className="daftar-kanan">
            <Leaf className="daftar-daun-kanan-kecil" size={70} />

            <span className="daftar-salam">Buat Akun Baru</span>
            <h2 className="daftar-judul">Rumah Karsa</h2>
            <div className="daftar-garis" />
            <p className="daftar-deskripsi">
              Isi data di bawah ini untuk mulai menjelajahi ribuan properti terbaik.
            </p>

            <div className="daftar-tab">
              <button
                type="button"
                className={role === 'pelanggan' ? 'daftar-tab-tombol aktif' : 'daftar-tab-tombol'}
                onClick={() => setRole('pelanggan')}
              >
                Pelanggan
              </button>
              <button
                type="button"
                className={role === 'admin' ? 'daftar-tab-tombol aktif' : 'daftar-tab-tombol'}
                onClick={() => setRole('admin')}
              >
                Admin
              </button>
            </div>

            {pesanGalat && <p className="daftar-galat">{pesanGalat}</p>}

            <form onSubmit={kirimForm} className="daftar-form">
              <div className="daftar-input-kotak">
                <User size={18} className="daftar-ikon-kiri" />
                <input
                  type="text"
                  placeholder="Nama Lengkap"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="daftar-input"
                />
              </div>

              <div className="daftar-input-kotak">
                <Mail size={18} className="daftar-ikon-kiri" />
                <input
                  type="email"
                  placeholder="Email Aktif"
                  value={surel}
                  onChange={(e) => setSurel(e.target.value)}
                  className="daftar-input"
                />
              </div>

              <div className="daftar-input-kotak">
                <Lock size={18} className="daftar-ikon-kiri" />
                <input
                  type={tampilkanSandi ? 'text' : 'password'}
                  placeholder="Password"
                  value={kataSandi}
                  onChange={(e) => setKataSandi(e.target.value)}
                  className="daftar-input"
                />
                <button
                  type="button"
                  className="daftar-ikon-kanan"
                  onClick={() => setTampilkanSandi(!tampilkanSandi)}
                >
                  {tampilkanSandi ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="daftar-input-kotak">
                <Lock size={18} className="daftar-ikon-kiri" />
                <input
                  type={tampilkanSandi ? 'text' : 'password'}
                  placeholder="Konfirmasi Password"
                  value={konfirmasiSandi}
                  onChange={(e) => setKonfirmasiSandi(e.target.value)}
                  className="daftar-input"
                />
              </div>

              <button type="submit" className="daftar-tombol-utama" disabled={sedangMuat}>
                {sedangMuat ? 'Mendaftarkan...' : 'Daftar Sekarang'}
              </button>
            </form>

            <p className="daftar-masuk">
              Sudah punya akun?{' '}
              <Link to="/masuk" className="daftar-masuk-link">Masuk di sini</Link>
            </p>

            <Link to="/" className="daftar-beranda">Kembali ke Beranda</Link>
          </section>
        </div>
      </main>
    </div>
  )
}