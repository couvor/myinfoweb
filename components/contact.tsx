import OilPaint from "./oil-paint";
import ContactDetails from "./contact-details";
import ContactForm from "./contact-form";

export default function Contact() {
  return (
    <section id="contact" aria-label="联系我们" className="contact-section section-fade relative">
      <div className="contact-scene" aria-hidden="true">
        <OilPaint motif="tide"/>
        <span className="contact-scene-glow" />
        <span className="contact-scene-glow-soft" />
      </div>
      <div className="relative z-[1] mx-auto max-w-[1440px] px-4 pt-16 pb-28 sm:px-6 lg:px-12 lg:pt-20 lg:pb-44">
        <div className="mb-16 flex items-center gap-4 font-mono text-[16px] tracking-[0.32em] text-dim">
          <span className="text-accent-soft">04</span>
          <span className="h-px w-12 bg-line-strong" />
        </div>

        <h2 className="font-serifcn text-[clamp(2.5rem,6vw,5.4rem)] font-black leading-[1.18]">
          以技术连接未来，
          <br />
          也期待连接<span className="font-serif font-normal italic text-accent-soft">你</span>。
        </h2>

        <div className="mt-20 grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <ContactDetails />
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
