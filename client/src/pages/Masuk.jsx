import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Home, Mail, Lock, Eye, EyeOff, Shield, Headphones, User } from 'lucide-react'
import { gunakanOtentikasi } from '../services/KonteksOtentikasi'
import '../styles/Masuk.css'

const Masuk = () => {
  const [surel, aturSurel] = useState('')
  const [kataSandi, aturKataSandi] = useState('')
  const [tampilkanSandi, aturTampilkanSandi] = useState(false)
  const [ingatSaya, aturIngatSaya] = useState(false)
  const [pesanGalat, aturPesanGalat] = useState('')
  const [sedangProses, aturSedangProses] = useState(false)

  const { fungsiMasuk } = gunakanOtentikasi()
  const fungsiArah = useNavigate()

  const tanganiKirim = async (kejadian) => {
    kejadian.preventDefault()
    aturPesanGalat('')
    aturSedangProses(true)

    try {
      await fungsiMasuk(surel, kataSandi)
      fungsiArah('/beranda')
    } catch (kesalahan) {
      aturPesanGalat('Surel atau kata sandi salah. Coba cek lagi.')
    } finally {
      aturSedangProses(false)
    }
  }

  return (
    <div className="masuk-halaman">
      <svg className="masuk-daun-kiri" viewBox="0 0 200 200" fill="currentColor">
        <path d="M20,100 Q60,20 100,60 Q140,100 100,140 Q60,180 20,100 Z" />
        <path d="M40,80 Q80,40 120,80 Q80,120 40,80 Z" />
      </svg>

      <svg className="masuk-daun-kanan" viewBox="0 0 200 200" fill="currentColor">
        <path d="M180,20 Q140,60 160,100 Q180,140 140,160 Q100,180 80,140 Q60,100 100,60 Q140,20 180,20 Z" />
      </svg>

      <nav className="masuk-navigasi">
        <div className="masuk-nav-logo">
          <Home size={32} fill="var(--navy)" />
          <span>Rumah Karsa</span>
        </div>
        <ul className="masuk-nav-menu">
          <li><a href="/">Beranda</a></li>
          <li><a href="/properti">Properti</a></li>
          <li><a href="/tentang">Tentang</a></li>
          <li><a href="/kontak">Kontak</a></li>
        </ul>
        <Link to="/masuk" className="masuk-nav-tombol">
          <User size={18} />
          Masuk
        </Link>
      </nav>

      <div className="masuk-konten">
        <div className="masuk-kotak">
          <div className="masuk-kiri">
            <img
              src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80"
              alt="Rumah modern"
              className="masuk-kiri-gambar"
            />
            <div className="masuk-kiri-overlay"></div>
            <div className="masuk-kiri-isi">
              <div className="masuk-logo">
                <Home size={36} fill="white" />
                <span>Rumah Karsa</span>
              </div>
              <div>
                <h1 className="masuk-judul-utama">
                  Temukan Rumah Impian Untuk Masa Depan Anda
                </h1>
                <p className="masuk-subjudul">
                  Mulai perjalanan mencari properti terbaik dengan mudah, aman, dan terpercaya.
                </p>
              </div>
              <div className="masuk-badge">
                <div className="masuk-badge-item">
                  <Shield size={22} color="#D4956A" />
                  <span>Terpercaya</span>
                </div>
                <div className="masuk-badge-pemisah"></div>
                <div className="masuk-badge-item">
                  <Home size={22} color="#D4956A" />
                  <span>Pilihan Terbaik</span>
                </div>
                <div className="masuk-badge-pemisah"></div>
                <div className="masuk-badge-item">
                  <Headphones size={22} color="#D4956A" />
                  <span>Dukungan 24/7</span>
                </div>
              </div>
            </div>
          </div>

          <div className="masuk-kanan">
            <svg className="masuk-daun-kanan-kecil" viewBox="0 0 100 100" fill="currentColor">
              <path d="M10,50 Q30,10 50,30 Q70,50 50,70 Q30,90 10,50 Z" />
            </svg>

            <div className="masuk-salam">Selamat Datang di</div>
            <h2 className="masuk-judul">Rumah Karsa</h2>
            <div className="masuk-garis"></div>
            <p className="masuk-deskripsi">
              Masuk untuk melanjutkan perjalanan mencari properti impian Anda
            </p>

            {pesanGalat && <div className="masuk-galat">{pesanGalat}</div>}

            <form onSubmit={tanganiKirim} className="masuk-form">
              <div className="masuk-input-kotak">
                <Mail size={20} className="masuk-ikon-kiri" />
                <input
                  type="text"
                  placeholder="Email atau Username"
                  value={surel}
                  onChange={(e) => aturSurel(e.target.value)}
                  className="masuk-input"
                  required
                />
              </div>

              <div className="masuk-input-kotak">
                <Lock size={20} className="masuk-ikon-kiri" />
                <input
                  type={tampilkanSandi ? 'text' : 'password'}
                  placeholder="Password"
                  value={kataSandi}
                  onChange={(e) => aturKataSandi(e.target.value)}
                  className="masuk-input"
                  required
                />
                <button
                  type="button"
                  onClick={() => aturTampilkanSandi(!tampilkanSandi)}
                  className="masuk-ikon-kanan"
                >
                  {tampilkanSandi ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              <div className="masuk-opsi">
                <label className="masuk-ingat">
                  <input
                    type="checkbox"
                    checked={ingatSaya}
                    onChange={(e) => aturIngatSaya(e.target.checked)}
                  />
                  <span>Ingat saya</span>
                </label>
                <a href="#" className="masuk-lupa">Lupa password?</a>
              </div>

              <button
                type="submit"
                disabled={sedangProses}
                className="masuk-tombol-utama"
              >
                {sedangProses ? 'Sedang Memproses...' : 'Masuk'}
              </button>

              <div className="masuk-pemisah">
                <div className="masuk-pemisah-garis"></div>
                <span>atau</span>
                <div className="masuk-pemisah-garis"></div>
              </div>

              <button type="button" className="masuk-tombol-google">
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Masuk dengan Google
              </button>
            </form>

            <p className="masuk-daftar">
              Belum punya akun? <Link to="/daftar">Daftar di sini</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Masuk