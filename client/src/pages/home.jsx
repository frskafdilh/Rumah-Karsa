import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Keunggulan from "../components/Keunggulan";
import PropertySection from "../components/PropertySection";
import About from "../components/About";
import Calculator from "../components/Calculator";
import Visit from "../components/Visit";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import "../styles/public.css";

function Home() {
  return (
    <>
      <Navbar />
      <main>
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
  );
}

export default Home;