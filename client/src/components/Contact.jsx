import { Phone, Mail, MapPin, Clock, } from "lucide-react";

function Contact() {
  return (
    <section id="contact" className="contact-section">
      <div className="contact-container">
        <p className="contact-label">
          Kontak Kami
        </p>

        <h2 className="contact-title">
          Hubungi Kami
        </h2>

        <p className="contact-description">
          Kami siap membantu Anda mendapatkan informasi lebih lengkap mengenai
          properti dan layanan kami.
        </p>

        <div className="contact-list">
          <div className="contact-item">
            <span className="contact-icon" aria-hidden="true">
              <Phone />
            </span>
            <div>
              <h3 className="contact-item-title">Telepon</h3>
              <p className="contact-item-text">+62 812-3456-7890</p>
            </div>
          </div>

          <div className="contact-item">
            <span className="contact-icon" aria-hidden="true">
              <Mail />
            </span>
            <div>
              <h3 className="contact-item-title">Email</h3>
              <p className="contact-item-text">info@rumahkarsa.com</p>
            </div>
          </div>

          <div className="contact-item">
            <span className="contact-icon" aria-hidden="true">
              <MapPin />
            </span>
            <div>
              <h3 className="contact-item-title">Alamat Kantor</h3>
              <p className="contact-item-text">
                Jl. Melati No. 12, Medan, Sumatera Utara
              </p>
            </div>
          </div>

          <div className="contact-item">
            <span className="contact-icon" aria-hidden="true">
              <Clock />
            </span>
            <div>
              <h3 className="contact-item-title">Jam Operasional</h3>
              <p className="contact-item-text">
                08.00 - 20.00, Senin - Minggu
              </p>
            </div>
          </div>
        </div>

        <div className="contact-actions">
          <a
            href="https://wa.me/6281234567890"
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
          >
            Chat via WhatsApp
          </a>

          <ul className="contact-social-list">
            <li>
              <a href="#" className="nav-link">Instagram</a>
            </li>
            <li>
              <a href="#" className="nav-link">Facebook</a>
            </li>
            <li>
              <a href="#" className="nav-link">TikTok</a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export default Contact;
