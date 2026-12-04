import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PenyediaOtentikasi } from "./services/KonteksOtentikasi.jsx";
import Home from "./pages/home.jsx";
import Masuk from "./pages/Masuk.jsx";
import Daftar from "./pages/Daftar.jsx";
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
        </Routes>
      </BrowserRouter>
    </PenyediaOtentikasi>
  );
}
export default App;