import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Home, Mail, Lock, Eye, EyeOff, User } from 'lucide-react'
import { gunakanOtentikasi } from '../services/KonteksOtentikasi'
import '../styles/Daftar.css'

const Daftar = () => {
  const [namaLengkap, aturNamaLengkap] = useState('')
  const [surel, aturSurel] = useState('')
  const [kataSandi, aturKataSandi] = useState('')
  const [konfirmasiSandi, aturKonfirmasiSandi] = useState('')
  const [tampilkanSandi, aturTampilkanSandi] = useState(false)
  const [pesanGalat, aturPesanGalat] = useState('')
  const [sedangProses, aturSedangProses] = useState(false)

  const { fungsiDaftar } = gunakanOtentikasi()
  const fungsiArah = useNavigate()

  const tanganiKirim = async (kejadian) => {
    kejadian.preventDefault()
    aturPesanGalat('')

    if (kataSandi !== konfirmasiSandi) {
      aturPesanGalat('Kata sandi tidak cocok.')
      return
    }

    aturSedangProses(true)

    try {
      await fungsiDaftar(surel, kataSandi, namaLengkap)
      fungsiArah('/masuk')
    } catch (kesalahan) {
      aturPesanGalat('Gagal mendaftar. Surel mungkin sudah terpakai.')
    } finally {
      aturSedangProses(false)
    }
  }

  return (
    <div className="daftar-halaman">
      <svg className="daftar-daun-kiri" viewBox="0 0 200 200" fill="currentColor">
        <path d="M20,100 Q60,20 100,60 Q140,100 100,140 Q60,180 20,100 Z" />
        <path d="M40,80 Q80,40 120,80 Q80,120 40,80 Z" />
      </svg>

      <svg className="daftar-daun-kanan" viewBox="0 0 200 200" fill="currentColor">
        <path d="M180,20 Q140,60 160,100 Q180,140 140,160 Q100,180 80,140 Q60,100 100,60 Q140,20 180,20 Z" />
      </svg>

      <nav className="daftar-navigasi">
        <div className="daftar-nav-logo">
          <Home size={32} fill="var(--navy)" />
          <span>Rumah Karsa</span>
        </div>
        <ul className="daftar-nav-menu">
          <li><a href="/">Beranda</a></li>
          <li><a href="/properti">Properti</a></li>
          <li><a href="/tentang">Tentang</a></li>
          <li><a href="/kontak">Kontak</a></li>
        </ul>
        <Link to="/masuk" className="daftar-nav-tombol">
          <User size={18} />
          Masuk
        </Link>
      </nav>

      <div className="daftar-konten">
        <div className="daftar-kotak">
          <div className="daftar-kiri">
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80"
              alt="Rumah modern"
              className="daftar-kiri-gambar"
            />
            <div className="daftar-kiri-overlay"></div>
            <div className="daftar-kiri-isi">
              <div className="daftar-logo">
                <Home size={36} fill="white" />
                <span>Rumah Karsa</span>
              </div>
              <div>
                <h1 className="daftar-judul-utama">
                  Mulai Perjalanan Anda Bersama Kami
                </h1>
                <p className="daftar-subjudul">
                  Bergabunglah untuk menemukan properti terbaik dengan mudah, aman, dan terpercaya.
                </p>
              </div>
              <div className="daftar-badge">
                <div className="daftar-badge-item">
                  <Home size={22} color="#D4956A" />
                  <span>Properti Terbaik</span>
                </div>
                <div className="daftar-badge-pemisah"></div>
                <div className="daftar-badge-item">
                  <Lock size={22} color="#D4956A" />
                  <span>Data Aman</span>
                </div>
              </div>
            </div>
          </div>

          <div className="daftar-kanan">
            <svg className="daftar-daun-kanan-kecil" viewBox="0 0 100 100" fill="currentColor">
              <path d="M10,50 Q30,10 50,30 Q70,50 50,70 Q30,90 10,50 Z" />
            </svg>

            <div className="daftar-salam">Buat Akun Baru</div>
            <h2 className="daftar-judul">Rumah Karsa</h2>
            <div className="daftar-garis"></div>
            <p className="daftar-deskripsi">
              Isi data diri Anda untuk mulai mencari properti impian
            </p>

            {pesanGalat && <div className="daftar-galat">{pesanGalat}</div>}

            <form onSubmit={tanganiKirim} className="daftar-form">
              <div className="daftar-input-kotak">
                <User size={20} className="daftar-ikon-kiri" />
                <input
                  type="text"
                  placeholder="Nama Lengkap"
                  value={namaLengkap}
                  onChange={(e) => aturNamaLengkap(e.target.value)}
                  className="daftar-input"
                  required
                />
              </div>

              <div className="daftar-input-kotak">
                <Mail size={20} className="daftar-ikon-kiri" />
                <input
                  type="email"
                  placeholder="Alamat Email"
                  value={surel}
                  onChange={(e) => aturSurel(e.target.value)}
                  className="daftar-input"
                  required
                />
              </div>

              <div className="daftar-input-kotak">
                <Lock size={20} className="daftar-ikon-kiri" />
                <input
                  type={tampilkanSandi ? 'text' : 'password'}
                  placeholder="Kata Sandi"
                  value={kataSandi}
                  onChange={(e) => aturKataSandi(e.target.value)}
                  className="daftar-input"
                  required
                />
                <button
                  type="button"
                  onClick={() => aturTampilkanSandi(!tampilkanSandi)}
                  className="daftar-ikon-kanan"
                >
                  {tampilkanSandi ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              <div className="daftar-input-kotak">
                <Lock size={20} className="daftar-ikon-kiri" />
                <input
                  type={tampilkanSandi ? 'text' : 'password'}
                  placeholder="Konfirmasi Kata Sandi"
                  value={konfirmasiSandi}
                  onChange={(e) => aturKonfirmasiSandi(e.target.value)}
                  className="daftar-input"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={sedangProses}
                className="daftar-tombol-utama"
              >
                {sedangProses ? 'Mendaftarkan...' : 'Daftar Akun'}
              </button>
            </form>

            <p className="daftar-masuk">
              Sudah punya akun? <Link to="/masuk">Masuk di sini</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Daftar