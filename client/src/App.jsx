import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PenyediaOtentikasi } from "./services/KonteksOtentikasi.jsx";
import RuteTerlindungi from "./components/RuteTerlindungi.jsx";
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
          <Route
            path="/admin"
            element={
              <RuteTerlindungi peran={["admin"]}>
                <div style={{ padding: "2rem" }}>Panel Admin (segera hadir)</div>
              </RuteTerlindungi>
            }
          />
        </Routes>
      </BrowserRouter>
    </PenyediaOtentikasi>
  );
}
export default App;