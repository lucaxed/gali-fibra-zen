import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { faqItems } from "@/constants/plans";
import ScrollReveal from "./ScrollReveal";

const FAQ = () => (
  <section className="py-20 md:py-32 bg-muted/30">
    <div className="container mx-auto px-6 max-w-3xl">
      <ScrollReveal>
        <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-center mb-12">
          Preguntas <span className="text-gradient">frecuentes</span>
        </h2>
      </ScrollReveal>
      <ScrollReveal>
        <Accordion type="single" collapsible className="space-y-3">
          {faqItems.map((item, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="glass-card px-6 border-none">
              <AccordionTrigger className="font-heading font-bold text-left hover:no-underline py-5">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground font-body pb-5 leading-relaxed">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </ScrollReveal>
    </div>
  </section>
);

export default FAQ;
