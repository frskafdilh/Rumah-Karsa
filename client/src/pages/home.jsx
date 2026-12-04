import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Keunggulan from "../components/Keunggulan";
import PropertySection from "../components/properti/KatalogProperti";
import About from "../components/About";
import Calculator from "../components/Calculator";
import Visit from "../components/Visit";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import "../styles/home.css";

function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Keunggulan />
        <PropertySection mode="home" />
        <About />
        <Calculator />
        <Visit />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default Home;
