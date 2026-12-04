import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { User } from "lucide-react";
import logoImg from "../assets/logo.png";
import { gunakanOtentikasi } from "../services/KonteksOtentikasi.jsx";

const links = [
  { label: "Beranda", href: "/" },
  { label: "Properti", href: "/properti" },
  { label: "Tentang", href: "#about" },
  { label: "Simulasi KPR", href: "#calculator" },
  { label: "Kontak", href: "#contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { pengguna, fungsiKeluar } = gunakanOtentikasi();

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const getLink = (href) => {
    if (href.startsWith("#") && location.pathname !== "/") {
      return `/${href}`;
    }

    return href;
  };

  async function handleKeluar() {
    closeMenu();
    await fungsiKeluar();
  }

  return (
    <header className="site-header">
      <nav className="site-nav">
        <a href="/" className="site-brand" onClick={closeMenu}>
          <img
            src={logoImg}
            alt="Logo Rumah Karsa"
            className="brand-logo"
          />
          <span>Rumah Karsa</span>
        </a>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
        >
          {menuOpen ? "×" : "☰"}
        </button>

        <div
          id="primary-navigation"
          className={`site-menu ${menuOpen ? "is-open" : ""}`}
        >
          <ul className="site-links">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={getLink(link.href)}
                  className="nav-link"
                  onClick={closeMenu}
                >
                  {link.label}
                </a>
              </li>
            ))}

            {pengguna?.peran === "admin" && (
              <li>
                <Link
                  to="/admin"
                  className="nav-link"
                  onClick={closeMenu}
                >
                  Panel Admin
                </Link>
              </li>
            )}
          </ul>

          {pengguna ? (
            <button
              type="button"
              className="btn-primary masuk-button"
              onClick={handleKeluar}
            >
              <User size={16} />
              Keluar ({pengguna.nama})
            </button>
          ) : (
            <Link
              to="/masuk"
              className="btn-primary masuk-button"
              onClick={closeMenu}
            >
              <User size={16} />
              Masuk
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
