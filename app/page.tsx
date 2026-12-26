import "./pencil.css";
import { Scene } from "@/components/pencil-scene";
import Partners from "@/components/partners";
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
      <main className="pencil">
        <Hero />
        <Narrative />
        <Chapters />
        <Numbers />
        <Tech />
        <Questions />
        <section className="partner-spread section-fade" id="partners" aria-label="明旸伙伴">
          <Scene name="city" />
          <Partners />
        </section>
        <Contact />
      </main>
      <Footer />
      <ExhibitionPopup />
    </>
  );
}
