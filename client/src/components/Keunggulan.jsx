import { ShieldCheck, House, Headset, BadgeCheck, } from "lucide-react";

const daftarKeunggulan = [
  {
    id: "properti-terpercaya",
    judul: "Properti Terpercaya",
    deskripsi: "Semua properti telah melalui verifikasi ketat.",
    ikon: ShieldCheck,
  },
  {
    id: "pilihan-properti",
    judul: "Pilihan Properti",
    deskripsi: "Temukan berbagai pilihan properti sesuai kebutuhan.",
    ikon: House,
  },
  {
    id: "layanan-terbaik",
    judul: "Layanan Terbaik",
    deskripsi: "Kami siap membantu Anda dalam proses pencarian properti.",
    ikon: Headset,
  },
  {
    id: "proses-aman",
    judul: "Proses Aman",
    deskripsi: "Proses transaksi dilakukan dengan aman dan transparan.",
    ikon: BadgeCheck,
  },
];

function Keunggulan() {
  return (
    <section className="keunggulan-section">
      <div className="keunggulan-container">
        <div className="keunggulan-header">
          <p className="section-label">Keunggulan Kami</p>
          <h2 className="section-title">Mengapa Memilih Rumah Karsa?</h2>
          <p className="section-subtitle">
            Kami berkomitmen untuk memberikan pengalaman terbaik dalam mencari
            dan memiliki properti impian Anda.
          </p>
        </div>

        <div className="keunggulan-grid">
          {daftarKeunggulan.map((keunggulan) => {
            const Ikon = keunggulan.ikon;

            return (
              <div
                className="card keunggulan-card"
                key={keunggulan.id}
              >
                <div className="keunggulan-icon-wrapper">
                  <Ikon className="keunggulan-icon" />
                </div>

                <h3 className="keunggulan-card-title">
                  {keunggulan.judul}
                </h3>

                <p className="keunggulan-card-description">
                  {keunggulan.deskripsi}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Keunggulan;