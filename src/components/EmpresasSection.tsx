import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ScrollReveal from "./ScrollReveal";

interface EmpresasPlan {
  name: string;
  price: number;
  badge: string;
  featured?: boolean;
  features: string[];
  mobileExtra: string;
  cta: string;
}

const plans: EmpresasPlan[] = [
  {
    name: "Tarifa Barriña",
    price: 60,
    badge: "Ideal para pequenos negocios",
    features: [
      "Fibra 1000 Mbps simétricos",
      "IP Fixa incluída",
      "Mantemento Premium",
      "Centralita — 2 Extensións",
      "Terminais incluídos (GRP 2604)",
      "18 meses de permanencia",
    ],
    mobileExtra: "Engade 1 liña móbil por +10€",
    cta: "Contratar Barriña",
  },
  {
    name: "Tarifa Chiscón",
    price: 85,
    badge: "Para empresas en crecemento",
    featured: true,
    features: [
      "Fibra 1000 Mbps simétricos",
      "IP Fixa incluída",
      "Mantemento Premium",
      "Centralita — 5 Extensións",
      "Terminais incluídos (GRP 2604)",
      "18 meses de permanencia",
    ],
    mobileExtra: "Engade ata 2 liñas móbil por +20€",
    cta: "Contratar Chiscón",
  },
  {
    name: "Tarifa Peme",
    price: 120,
    badge: "Para empresas consolidadas",
    features: [
      "Fibra 1000 Mbps simétricos",
      "IP Fixa incluída",
      "Mantemento Premium",
      "Centralita — 10 Extensións",
      "Router profesional con back-up incluído",
      "18 meses de permanencia",
    ],
    mobileExtra: "Engade ata 5 liñas móbil por +50€",
    cta: "Contratar Peme",
  },
];

const featureStrips = [
  "⚡ Resolución de avarías en menos de 8 horas dende a notificación",
  "📞 Centralita con liña de cabeceira, locucións, horarios e numeracións curtas",
  "🏢 Solución completa para o teu negocio en Galicia",
];

const EmpresasSection = ({ onContract }: { onContract: (planName: string) => void }) => {
  return (
    <section id="empresas" className="py-20 md:py-32 bg-muted/20">
      <div className="container mx-auto px-6">
        <ScrollReveal>
          <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-center mb-4">
            GaliFibra <span className="text-gradient">Empresas</span>
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto font-body">
            Solucións profesionais para o teu negocio. Fibra simétrica, centralita e soporte premium.
          </p>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {plans.map((plan, i) => (
            <ScrollReveal key={plan.name} delay={i * 0.1}>
              <motion.div
                whileHover={{ y: -4 }}
                className={`glass-card-hover p-6 relative flex flex-col h-full ${
                  plan.featured ? "ring-2 ring-primary border-primary/40" : ""
                }`}
              >
                {plan.featured && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground font-heading text-xs">
                    Máis popular
                  </Badge>
                )}
                <Badge variant="outline" className="self-start mb-4 text-xs font-body">
                  {plan.badge}
                </Badge>
                <h3 className="font-heading font-extrabold text-xl mb-3">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl font-heading font-extrabold text-foreground">{plan.price}€</span>
                  <span className="text-sm text-muted-foreground">/mes</span>
                </div>
                <p className="text-xs text-muted-foreground mb-5 font-body">(sen IVE)</p>
                <ul className="space-y-2 mb-5 flex-1">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-sm font-body">
                      <span className="text-primary mt-0.5">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground mb-4 font-body">{plan.mobileExtra}</p>
                <Button
                  className={`w-full font-heading font-bold rounded-xl py-5 ${
                    plan.featured
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "bg-muted text-foreground hover:bg-muted/80"
                  }`}
                  onClick={() => onContract(plan.name)}
                >
                  {plan.cta}
                </Button>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>

        {/* Feature strips */}
        <div className="grid md:grid-cols-3 gap-4">
          {featureStrips.map((text, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="glass-card p-4 text-center text-sm font-body text-muted-foreground">
                {text}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EmpresasSection;
