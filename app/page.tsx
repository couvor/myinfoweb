import "./oil.css";
import Navbar from "@/components/navbar";
import { Questions } from "@/components/experience";
import Hero from "@/components/hero";
import Narrative from "@/components/narrative";
import Chapters from "@/components/chapters";
import Numbers from "@/components/numbers";
import Tech from "@/components/tech";
import Contact from "@/components/contact";
import ExhibitionPopup from "@/components/exhibition-popup";
import SectionFade from "@/components/section-fade";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <>
      <SectionFade />
      <Navbar />
      <main className="oil-page">
        <Hero />
        <Narrative />
        <Chapters />
        <Numbers />
        <Tech />
        <Questions />
        <Contact />
      </main>
      <Footer />
      <ExhibitionPopup />
    </>
  );
}
