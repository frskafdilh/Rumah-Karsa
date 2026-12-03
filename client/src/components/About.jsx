import gambarTentang from '../assets/about/foto-tentang.jpg'

export default function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="about-section"
    >
      <div className="about-container">
        <img
          src={gambarTentang}
          alt="Foto-tentang"
          loading="lazy"
          className="about-image"
        />

        <div>
          <span className="about-label">
            TENTANG KAMI
          </span>
          <h2
            id="about-title"
            className="about-title"
          >
            Tentang Rumah Karsa
          </h2>
          <p className="about-description">
            Rumah Karsa adalah platform properti terpercaya yang menghubungkan
            Anda dengan rumah dan apartemen terbaik di berbagai lokasi
            strategis. Kami hadir untuk memberikan solusi properti yang aman,
            mudah, dan menguntungkan.
          </p>
        </div>
      </div>
    </section>
  )
}
