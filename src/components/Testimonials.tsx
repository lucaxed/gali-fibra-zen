import { motion } from "framer-motion";

const testimonials = [
  { quote: "Por fin podo traballar desde casa sen que a conexión me falle. Antes con R tiña cortes cada hora. Agora, un ano sen un só problema.", name: "Carlos M.", concello: "Chantada, Lugo" },
  { quote: "Instalaron nun martes pola mañá. Para o mediodía xa tiña 1000 megas funcionando. Non me o podía creer.", name: "Antía R.", concello: "Samos, Lugo" },
  { quote: "Vivimos nunha aldea de 40 casas. Nunca pensamos que íamos ter fibra aquí. GaliFibra fixo o imposible.", name: "Manuel e Rosa F.", concello: "Carballedo, Lugo" },
  { quote: "Teño fibra + móbil + TV e pago moito menos que antes só coa fibra de Movistar. E ademais cólleme o teléfono alguén de aquí.", name: "Lucía V.", concello: "Arteixo, A Coruña" },
  { quote: "O técnico coñecía perfectamente a miña zona. Non me tivo que explicar nada. Veciño falando con veciño.", name: "Xosé A.", concello: "Tordoia, A Coruña" },
  { quote: "Para a miña casa rural era un luxo ter boa conexión. Agora véndola como un punto forte. Mercei ben.", name: "Pilar C.", concello: "O Saviñao, Lugo" },
];

const getInitials = (name: string) =>
  name.split(" ").map((w) => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();

const Testimonials = () => (
  <section className="w-full bg-background py-20 md:py-[80px] px-6">
    <div className="text-center mb-12">
      <p className="text-primary text-xs tracking-[3px] uppercase font-body font-semibold">
        O QUE DIN OS NOSOS CLIENTES
      </p>
      <h2
        className="font-heading font-extrabold text-foreground mt-2"
        style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)" }}
      >
        Veciños reais. Resultados reais.
      </h2>
    </div>

    <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
      {testimonials.map((t, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.1 }}
          viewport={{ once: true }}
          className="bg-card border border-border rounded-[var(--radius)] p-7 relative border-l-[3px] border-l-primary"
        >
          <div className="text-base tracking-[2px]" style={{ color: "#f59e0b" }}>
            ★★★★★
          </div>
          <p className="font-body text-foreground text-[0.95rem] leading-relaxed mt-3 italic">
            "{t.quote}"
          </p>
          <div className="flex items-center gap-3 mt-5">
            <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm font-body">
              {getInitials(t.name)}
            </div>
            <div>
              <p className="font-bold text-sm text-foreground font-body">{t.name}</p>
              <p className="text-primary text-xs font-semibold font-body">{t.concello}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>

    <p className="text-center mt-12 text-muted-foreground text-sm font-body">
      Máis de 14.427 clientes en 30 concellos de Galicia · Puntuación media: ★ 4.9/5
    </p>
  </section>
);

export default Testimonials;
