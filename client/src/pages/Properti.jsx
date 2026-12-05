import Navbar from "../components/Navbar";
import PropertySection from "../components/properti/KatalogProperti";
import Footer from "../components/Footer";
import "../styles/home.css";


function Properti() {
  return (
    <>
      <Navbar />

      <main>
        <PropertySection />
      </main>

      <Footer />
    </>
  );
}

export default Properti;