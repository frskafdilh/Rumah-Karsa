import { useState } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, CalendarCheck, Landmark, Wallet,
  Menu, X, Home, Building2,
} from 'lucide-react'
import { gunakanOtentikasi } from '../services/KonteksOtentikasi.jsx'
import '../styles/AdminLayout.css'

const menuDasar = [
  { label: 'Ringkasan', to: '/admin', ikon: LayoutDashboard, end: true },
  { label: 'Kunjungan', to: '/admin/kunjungan', ikon: CalendarCheck },
  { label: 'Status KPR', to: '/admin/kpr', ikon: Landmark },
  { label: 'Verifikasi Pembayaran', to: '/admin/pembayaran', ikon: Wallet },
]

const menuAdmin = [
  { label: 'Kelola Properti', to: '/admin/properti', ikon: Building2 },
]

function DaunDekor({ className }) {
  return (
    <svg
      className={className}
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
  )
}

export default function AdminLayout() {
  const [terbuka, setTerbuka] = useState(false)
  const { pengguna } = gunakanOtentikasi()
  const { pathname } = useLocation()

  const menu = pengguna?.peran === 'admin'
    ? [...menuDasar, ...menuAdmin]
    : menuDasar

  const aktif = menu.find((m) =>
    m.end
      ? pathname === m.to || pathname === `${m.to}/`
      : pathname.startsWith(m.to)
  )

  const inisial = pengguna?.nama?.charAt(0).toUpperCase() || 'A'
  const labelPeran = pengguna?.peran === 'admin' ? 'Administrator' : 'Agen'

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${terbuka ? 'is-open' : ''}`}>
        <DaunDekor className="admin-daun-sidebar" />

        <div className="admin-brand">
          <DaunDekor className="admin-brand-daun" />
          <div>
            <strong>Rumah Karsa</strong>
            <small>Panel Admin</small>
          </div>
        </div>

        <nav className="admin-menu">
          {menu.map(({ label, to, ikon: Ikon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `admin-link ${isActive ? 'is-active' : ''}`}
              onClick={() => setTerbuka(false)}
            >
              <Ikon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <Link to="/" className="admin-link admin-link-bawah">
          <Home size={18} />
          Kembali ke situs
        </Link>
      </aside>

      {terbuka && (
        <div
          className="admin-backdrop"
          onClick={() => setTerbuka(false)}
        />
      )}

      <div className="admin-main">
        <DaunDekor className="admin-daun-main" />

        <header className="admin-topbar">
          <button
            type="button"
            className="admin-toggle"
            onClick={() => setTerbuka(!terbuka)}
            aria-label={terbuka ? 'Tutup menu' : 'Buka menu'}
          >
            {terbuka ? <X size={20} /> : <Menu size={20} />}
          </button>

          <h2 className="admin-topbar-judul">
            {aktif?.label ?? 'Panel Admin'}
          </h2>

          <div className="admin-user">
            <span className="admin-avatar">{inisial}</span>
            <div className="admin-user-teks">
              <strong>{pengguna?.nama}</strong>
              <small>{labelPeran}</small>
            </div>
          </div>
        </header>

        <main className="admin-konten">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
