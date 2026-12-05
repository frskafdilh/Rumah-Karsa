import { Link } from 'react-router-dom'
import {
  CalendarCheck,
  Landmark,
  Wallet,
  Building2,
} from 'lucide-react'
import { gunakanOtentikasi } from '../../services/KonteksOtentikasi.jsx'

const pintasanDasar = [
  {
    to: '/admin/kunjungan',
    ikon: CalendarCheck,
    judul: 'Kunjungan',
    ket: 'Kelola jadwal dan status kunjungan.',
  },
  {
    to: '/admin/kpr',
    ikon: Landmark,
    judul: 'Status KPR',
    ket: 'Perbarui keputusan bank atas pengajuan KPR.',
  },
  {
    to: '/admin/pembayaran',
    ikon: Wallet,
    judul: 'Verifikasi Pembayaran',
    ket: 'Periksa bukti transfer dan pembayaran.',
  },
]

const pintasanAdmin = {
  to: '/admin/properti',
  ikon: Building2,
  judul: 'Kelola Properti',
  ket: 'Tambah, edit, dan kelola informasi properti.',
}

export default function AdminRingkasan() {
  const { pengguna } = gunakanOtentikasi()

  const pintasan = pengguna?.peran === 'admin'
    ? [...pintasanDasar, pintasanAdmin]
    : pintasanDasar

  return (
    <>
      <section className="admin-sambutan">
        <h1>Selamat datang, {pengguna?.nama}</h1>
        <p>
          Kelola properti, kunjungan, KPR, dan pembayaran Rumah Karsa
          dari satu tempat.
        </p>

        <svg
          className="admin-sambutan-daun"
          viewBox="0 0 200 200"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M30 172C26 96 84 34 170 28c4 84-54 146-140 144z" />
          <path d="M30 172L130 72" />
          <path d="M58 144l30 2M78 124l30 2M98 104l30 2" />
          <path d="M58 144l2-28M78 124l2-28M98 104l2-28" />
        </svg>
      </section>

      <div className="admin-grid">
        {pintasan.map(({ to, ikon: Ikon, judul, ket }) => (
          <Link
            key={to}
            to={to}
            className="admin-kartu admin-kartu-link"
          >
            <div className="admin-kartu-ikon">
              <Ikon size={22} />
            </div>
            <strong>{judul}</strong>
            <span>{ket}</span>
          </Link>
        ))}
      </div>
    </>
  )
}
