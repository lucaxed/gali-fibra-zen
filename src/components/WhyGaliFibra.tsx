import { features } from "@/constants/plans";
import ScrollReveal from "./ScrollReveal";

const WhyGaliFibra = () => (
  <section className="py-20 md:py-32">
    <div className="container mx-auto px-6">
      <ScrollReveal>
        <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-center mb-4">
          Por que <span className="text-gradient">GaliFibra</span>?
        </h2>
        <p className="text-center text-muted-foreground mb-16 max-w-xl mx-auto">
          Somos veciños teus. Falamos galego, entendemos as túas necesidades e dámosche o mellor servizo.
        </p>
      </ScrollReveal>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <ScrollReveal key={f.title} delay={i * 0.1}>
            <div className="glass-card-hover p-6 h-full">
              <span className="text-3xl mb-4 block">{f.icon}</span>
              <h3 className="font-heading font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground font-body leading-relaxed">{f.description}</p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </div>
  </section>
);

export default WhyGaliFibra;
