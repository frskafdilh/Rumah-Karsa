import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Leaf } from 'lucide-react'
import { gunakanOtentikasi } from '../services/KonteksOtentikasi'
import logoImg from '../assets/logo.png'
import heroImg from '../assets/hero.png'
import '../styles/Masuk.css'

export default function Masuk() {
  const { fungsiMasuk, fungsiKeluar } = gunakanOtentikasi()
  const arahkan = useNavigate()
  const lokasi = useLocation()

  const dariState = lokasi.state?.dari
  const halamanAsal =
    typeof dariState === 'string' &&
    dariState.startsWith('/') &&
    !dariState.startsWith('//')
      ? dariState
      : null

  const [surel, setSurel] = useState('')
  const [kataSandi, setKataSandi] = useState('')
  const [role, setRole] = useState('pelanggan')
  const [tampilkanSandi, setTampilkanSandi] = useState(false)
  const [sedangMuat, setSedangMuat] = useState(false)
  const [pesanGalat, setPesanGalat] = useState('')

  function tentukanTujuan(peranPengguna) {
    if (peranPengguna === 'admin') return '/admin'

    if (halamanAsal && !halamanAsal.startsWith('/admin')) {
      return halamanAsal
    }

    return '/'
  }

  async function kirimForm(e) {
    e.preventDefault()
    setPesanGalat('')

    if (!surel || !kataSandi) {
      setPesanGalat('Email dan password wajib diisi ya!')
      return
    }

    setSedangMuat(true)

    try {
      const hasil = await fungsiMasuk(surel, kataSandi)
      const peranAsli = hasil?.pengguna?.peran ?? hasil?.peran

      if (peranAsli !== role) {
        await fungsiKeluar()
        throw new Error(
          `Akun ini bukan akun ${role === 'admin' ? 'Admin' : 'Pelanggan'}. Silakan pilih tab yang sesuai.`
        )
      }

      arahkan(tentukanTujuan(peranAsli), { replace: true })
    } catch (err) {
      setPesanGalat(err.message || 'Gagal masuk. Cek email/password kau.')
    } finally {
      setSedangMuat(false)
    }
  }

  return (
    <div className="masuk-halaman">
      <Leaf className="masuk-daun masuk-daun-kiri" size={220} />
      <Leaf className="masuk-daun masuk-daun-kanan" size={200} />

      <header className="masuk-header">
        <div className="masuk-header-logo">
          <img src={logoImg} alt="Logo" className="masuk-logo-img" />
          <span>Rumah Karsa</span>
        </div>
      </header>

      <main className="masuk-main">
        <div className="masuk-kotak">
          <section className="masuk-kiri">
            <img
              src={heroImg}
              alt="Rumah Mewah"
              className="masuk-kiri-gambar"
            />
            <div className="masuk-kiri-overlay" />
            <div className="masuk-kiri-isi">
              <div className="masuk-kiri-brand">
                <img src={logoImg} alt="Logo" className="masuk-kiri-logo" />
                <span>Rumah Karsa</span>
              </div>

              <div>
                <p className="masuk-eyebrow">RUMAH KARSA</p>
                <h1 className="masuk-judul-utama">
                  Temukan Rumah Impian<br />Untuk Masa Depan Anda
                </h1>
                <p className="masuk-subjudul">
                  Mulai perjalanan mencari properti terbaik dengan mudah,
                  aman, dan terpercaya.
                </p>
              </div>

              <div className="masuk-badge">
                <div className="masuk-badge-item">
                  <span className="masuk-titik masuk-titik-emas" />
                  Terpercaya
                </div>
                <div className="masuk-badge-pemisah" />
                <div className="masuk-badge-item">
                  <span className="masuk-titik masuk-titik-outline" />
                  Pilihan Terbaik
                </div>
                <div className="masuk-badge-pemisah" />
                <div className="masuk-badge-item">
                  <span className="masuk-titik masuk-titik-coklat" />
                  Dukungan 24/7
                </div>
              </div>
            </div>
          </section>

          <section className="masuk-kanan">
            <Leaf className="masuk-daun-kanan-kecil" size={70} />

            <span className="masuk-salam">Selamat Datang di</span>
            <h2 className="masuk-judul">Rumah Karsa</h2>
            <div className="masuk-garis" />
            <p className="masuk-deskripsi">
              Masuk untuk melanjutkan perjalanan mencari properti impian Anda.
            </p>

            <div className="masuk-tab">
              <button
                type="button"
                className={role === 'pelanggan' ? 'masuk-tab-tombol aktif' : 'masuk-tab-tombol'}
                onClick={() => setRole('pelanggan')}
              >
                Pelanggan
              </button>
              <button
                type="button"
                className={role === 'admin' ? 'masuk-tab-tombol aktif' : 'masuk-tab-tombol'}
                onClick={() => setRole('admin')}
              >
                Admin
              </button>
            </div>

            {pesanGalat && <p className="masuk-galat">{pesanGalat}</p>}

            <form onSubmit={kirimForm} className="masuk-form">
              <div className="masuk-input-kotak">
                <Mail size={18} className="masuk-ikon-kiri" />
                <input
                  type="text"
                  placeholder="Email atau Username"
                  value={surel}
                  onChange={(e) => setSurel(e.target.value)}
                  className="masuk-input"
                />
              </div>

              <div className="masuk-input-kotak">
                <Lock size={18} className="masuk-ikon-kiri" />
                <input
                  type={tampilkanSandi ? 'text' : 'password'}
                  placeholder="Password"
                  value={kataSandi}
                  onChange={(e) => setKataSandi(e.target.value)}
                  className="masuk-input"
                />
                <button
                  type="button"
                  className="masuk-ikon-kanan"
                  onClick={() => setTampilkanSandi(!tampilkanSandi)}
                >
                  {tampilkanSandi ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="masuk-opsi">
                <label className="masuk-ingat">
                  <input type="checkbox" />
                  <span>Ingat saya</span>
                </label>
                <a href="#" className="masuk-lupa">Lupa password?</a>
              </div>

              <button type="submit" className="masuk-tombol-utama" disabled={sedangMuat}>
                {sedangMuat ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <p className="masuk-daftar">
              Belum punya akun?{' '}
              <Link to="/daftar" className="masuk-daftar-link">Daftar di sini</Link>
            </p>

            <Link to="/" className="masuk-beranda">Kembali ke Beranda</Link>
          </section>
        </div>
      </main>
    </div>
  )
}
