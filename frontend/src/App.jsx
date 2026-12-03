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

function HalamanKosong({ judul }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800">{judul}</h1>
        <p className="mt-4 text-gray-600">Halaman ini sedang dalam pengerjaan.</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HalamanBeranda />} />
        <Route path="/masuk" element={<HalamanKosong judul="Halaman Masuk" />} />
        <Route path="/daftar" element={<HalamanKosong judul="Halaman Daftar" />} />
        <Route path="/properti" element={<HalamanKosong judul="Katalog Properti" />} />
        <Route path="/kunjungan" element={<HalamanKosong judul="Formulir Kunjungan" />} />
        <Route path="/pemesanan" element={<HalamanKosong judul="Halaman Pemesanan" />} />
        <Route path="/pembayaran" element={<HalamanKosong judul="Halaman Pembayaran" />} />
        <Route path="/admin" element={<HalamanKosong judul="Panel Admin" />} />
      </Routes>
    </BrowserRouter>
  )
}