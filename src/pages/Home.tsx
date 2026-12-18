import Footer from "../components/Footer";
import HeroSection from "../components/HeroSection";
import ProductsSection, { BrandAboutBanner } from "../components/ProductsSection";
import HomeNewsSection from "../components/HomeNewsSection";
import "./Home.css";

export default function Home() {
  return (
    <div id="top" className="home-page">
      <main>
        <HeroSection />
        <ProductsSection />
        <HomeNewsSection />
        <BrandAboutBanner />
      </main>
      <Footer logoHref="#top" />
    </div>
  );
}
