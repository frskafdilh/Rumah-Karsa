import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/home.jsx";
import "./styles/public.css";
import "./App.css";
import "./Index.css";
import Pembayaran from "./pages/pembayaran.jsx";
import VerifikasiPembayaran from "./pages/admin/VerifikasiPembayaran.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pembayaran" element={<Pembayaran />} />
        <Route path="/admin/verifikasi" element={<VerifikasiPembayaran />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
