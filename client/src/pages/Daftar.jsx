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
  const [tampilkanSandi, setTampilkanSandi] = useState(false)
  const [tampilkanKonfirmasi, setTampilkanKonfirmasi] = useState(false)
  const [sedangMuat, setSedangMuat] = useState(false)
  const [pesanGalat, setPesanGalat] = useState('')

  async function kirimForm(e) {
    e.preventDefault()
    setPesanGalat('')

    if (!nama.trim() || !surel.trim() || !kataSandi || !konfirmasiSandi) {
      setPesanGalat('Semua kolom wajib diisi ya!')
      return
    }

    if (kataSandi !== konfirmasiSandi) {
      setPesanGalat('Password dan konfirmasi password tidak sama!')
      return
    }

    setSedangMuat(true)

    try {
      await fungsiDaftar(surel, kataSandi, nama.trim())
      arahkan('/masuk')
    } catch (err) {
      setPesanGalat(err.message || 'Gagal daftar. Coba lagi nanti.')
    } finally {
      setSedangMuat(false)
    }
  }

  return (
    <div className="daftar-halaman">
      <Leaf className="daftar-daun daftar-daun-kiri" />
      <Leaf className="daftar-daun daftar-daun-kanan" />

      <main className="daftar-main">
        <div className="daftar-kotak">
          <section className="daftar-kiri">
            <img
              src={heroImg}
              alt="Rumah Rumah Karsa"
              className="daftar-kiri-gambar"
            />
            <div className="daftar-kiri-overlay" />

            <div className="daftar-kiri-isi">
              <div className="daftar-kiri-brand">
                <img src={logoImg} alt="Logo Rumah Karsa" className="daftar-kiri-logo" />
                <span>Rumah Karsa</span>
              </div>

              <div className="daftar-kiri-teks">
                <p className="daftar-eyebrow">RUMAH KARSA</p>
                <h1 className="daftar-judul-utama">
                  Bergabunglah Bersama Kami Hari Ini
                </h1>
                <p className="daftar-subjudul">
                  Ciptakan akun dan mulai perjalanan menemukan properti
                  impian Anda bersama Rumah Karsa.
                </p>
              </div>

              <div className="daftar-badge">
                <div className="daftar-badge-item">Gratis & Mudah</div>
                <div className="daftar-badge-pemisah" />
                <div className="daftar-badge-item">Akses Eksklusif</div>
                <div className="daftar-badge-pemisah" />
                <div className="daftar-badge-item">Dukungan Penuh</div>
              </div>
            </div>
          </section>

          <section className="daftar-kanan">
            <Leaf className="daftar-daun-kanan-kecil" />

            <div className="daftar-form-konten">
              <span className="daftar-salam">Buat Akun Baru</span>

              <h2 className="daftar-judul">Rumah Karsa</h2>
              <div className="daftar-garis" />

              <p className="daftar-deskripsi">
                Isi data di bawah ini untuk mulai menjelajahi ribuan
                properti terbaik.
              </p>

              <div className="daftar-info-peran">
                <User size={16} />
                <span>Pendaftaran akun Pelanggan</span>
              </div>

              {pesanGalat && (
                <p className="daftar-galat">{pesanGalat}</p>
              )}

              <form onSubmit={kirimForm} className="daftar-form">
                <div className="daftar-input-kotak">
                  <User size={19} className="daftar-ikon-kiri" />
                  <input
                    type="text"
                    placeholder="Nama Lengkap"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className="daftar-input"
                    autoComplete="name"
                  />
                </div>

                <div className="daftar-input-kotak">
                  <Mail size={19} className="daftar-ikon-kiri" />
                  <input
                    type="email"
                    placeholder="Email Aktif"
                    value={surel}
                    onChange={(e) => setSurel(e.target.value)}
                    className="daftar-input"
                    autoComplete="email"
                  />
                </div>

                <div className="daftar-input-kotak">
                  <Lock size={19} className="daftar-ikon-kiri" />
                  <input
                    type={tampilkanSandi ? 'text' : 'password'}
                    placeholder="Password"
                    value={kataSandi}
                    onChange={(e) => setKataSandi(e.target.value)}
                    className="daftar-input"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="daftar-ikon-kanan"
                    onClick={() => setTampilkanSandi(!tampilkanSandi)}
                    aria-label={tampilkanSandi ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    {tampilkanSandi ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                <div className="daftar-input-kotak">
                  <Lock size={19} className="daftar-ikon-kiri" />
                  <input
                    type={tampilkanKonfirmasi ? 'text' : 'password'}
                    placeholder="Konfirmasi Password"
                    value={konfirmasiSandi}
                    onChange={(e) => setKonfirmasiSandi(e.target.value)}
                    className="daftar-input"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="daftar-ikon-kanan"
                    onClick={() => setTampilkanKonfirmasi(!tampilkanKonfirmasi)}
                    aria-label={tampilkanKonfirmasi ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'}
                  >
                    {tampilkanKonfirmasi ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                <button
                  type="submit"
                  className="daftar-tombol-utama"
                  disabled={sedangMuat}
                >
                  {sedangMuat ? 'Mendaftarkan...' : 'Daftar Sekarang'}
                </button>
              </form>

              <p className="daftar-masuk">
                Sudah punya akun?{' '}
                <Link to="/masuk" className="daftar-masuk-link">
                  Masuk di sini
                </Link>
              </p>

              <Link to="/" className="daftar-beranda">
                Kembali ke Beranda
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
