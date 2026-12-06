import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { PenyediaOtentikasi } from "./services/KonteksOtentikasi.jsx";
import RuteTerlindungi from "./components/RuteTerlindungi.jsx";
import AdminLayout from "./components/AdminLayout.jsx";
import AdminRingkasan from "./pages/admin/AdminRingkasan.jsx";
import AdminKunjungan from "./pages/admin/AdminKunjungan.jsx";
import AdminKpr from "./pages/admin/AdminKpr.jsx";
import VerifikasiPembayaran from "./pages/admin/VerifikasiPembayaran.jsx";
import AdminProperti from "./pages/admin/AdminProperti.jsx";
import Home from "./pages/home.jsx";
import Masuk from "./pages/Masuk.jsx";
import Daftar from "./pages/Daftar.jsx";
import Properti from "./pages/Properti.jsx";
import Pemesanan from "./pages/Pemesanan.jsx";
import Pembayaran from "./pages/pembayaran.jsx";
import "./styles/home.css";
import "./App.css";
import "./index.css";

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.slice(1));

      if (element) {
        element.scrollIntoView({ behavior: "instant", block: "start" });
        return;
      }
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <PenyediaOtentikasi>
      <BrowserRouter>
        <ScrollToTop />

        <Routes>
          {/* Route Publik */}
          <Route path="/" element={<Home />} />
          <Route path="/properti" element={<Properti />} />
          <Route path="/masuk" element={<Masuk />} />
          <Route path="/daftar" element={<Daftar />} />
          <Route path="/pembayaran" element={<Pembayaran />} />
          <Route path="/pembayaran/:id_transaksi" element={<Pembayaran />} />

          {/* Route Pelanggan */}
          <Route
            path="/pemesanan/:id_properti"
            element={
              <RuteTerlindungi peran={["pelanggan"]}>
                <Pemesanan />
              </RuteTerlindungi>
            }
          />

          {/* Route Admin khusus Admin */}
          <Route
            path="/admin"
            element={
              <RuteTerlindungi peran={["admin"]}>
                <AdminLayout />
              </RuteTerlindungi>
            }
          >
            <Route index element={<AdminRingkasan />} />
            <Route path="kunjungan" element={<AdminKunjungan />} />
            <Route path="kpr" element={<AdminKpr />} />
            <Route path="pembayaran" element={<VerifikasiPembayaran />} />
            <Route
              path="verifikasi"
              element={<Navigate to="/admin/pembayaran" replace />}
            />

            <Route
              path="properti"
              element={
                <RuteTerlindungi peran={["admin"]}>
                  <AdminProperti />
                </RuteTerlindungi>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </PenyediaOtentikasi>
  );
}

export default App;
