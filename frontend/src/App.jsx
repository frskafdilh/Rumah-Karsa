import "./App.css"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import Navbar from "./components/Navbar.jsx"
import Hero from "./components/Hero.jsx"
import Keunggulan from "./components/Keunggulan.jsx"
import PropertySection from "./components/PropertySection.jsx"
import About from "./components/About.jsx"
import Calculator from "./components/Calculator.jsx"
import Visit from "./components/Visit.jsx"
import Contact from "./components/Contact.jsx"
import Footer from "./components/Footer.jsx"
import Masuk from "./halaman/Masuk.jsx"
import Daftar from "./halaman/Daftar.jsx"
import { PenyediaOtentikasi } from "./konteks/KonteksOtentikasi.jsx"

function HalamanBeranda() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        <Hero />
        <Keunggulan />
        <PropertySection />
        <About />
        <Calculator />
        <Visit />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <PenyediaOtentikasi>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HalamanBeranda />} />
          <Route path="/masuk" element={<Masuk />} />
          <Route path="/daftar" element={<Daftar />} />
        </Routes>
      </BrowserRouter>
    </PenyediaOtentikasi>
  )
}