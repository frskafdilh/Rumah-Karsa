import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PenyediaOtentikasi } from "./services/KonteksOtentikasi.jsx";
import RuteTerlindungi from "./components/RuteTerlindungi.jsx";
import AdminLayout from "./components/AdminLayout.jsx";
import AdminRingkasan from "./pages/admin/AdminRingkasan.jsx";
import AdminKunjungan from "./pages/admin/AdminKunjungan.jsx";
import AdminKpr from "./pages/admin/AdminKpr.jsx";
import AdminPembayaran from "./pages/admin/AdminPembayaran.jsx";
import Home from "./pages/home.jsx";
import Masuk from "./pages/Masuk.jsx";
import Daftar from "./pages/Daftar.jsx";
import Pemesanan from "./pages/Pemesanan.jsx";
import "./styles/home.css";
import "./App.css";
import "./index.css";

function App() {
  return (
    <PenyediaOtentikasi>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/masuk" element={<Masuk />} />
          <Route path="/daftar" element={<Daftar />} />

          <Route path="/pemesanan/:id_properti" element={<RuteTerlindungi><Pemesanan /></RuteTerlindungi>}/>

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
            <Route path="pembayaran" element={<AdminPembayaran />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PenyediaOtentikasi>
  );
}

export default App;
