import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import LegalNote from "./LegalNote";

const operators = ["Movistar", "Vodafone", "Orange", "R", "Outro"];
const services = [
  { key: "fibra", label: "📶 Fibra" },
  { key: "mobil", label: "📱 Móbil" },
  { key: "tv", label: "📺 TV" },
] as const;

type ServiceKey = (typeof services)[number]["key"];

const SavingsCalculator = () => {
  const [operator, setOperator] = useState("Movistar");
  const [selected, setSelected] = useState<Set<ServiceKey>>(new Set(["fibra", "mobil"]));
  const [price, setPrice] = useState(65);

  const toggle = (key: ServiceKey) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const { gfPrice, monthly, annual } = useMemo(() => {
    let gf = 0;
    if (selected.has("fibra")) gf += 15;
    if (selected.has("mobil")) gf += 8.95;
    if (selected.has("tv")) gf += 4.5;
    const m = Math.max(0, price - gf);
    return { gfPrice: gf, monthly: m, annual: m * 12 };
  }, [selected, price]);

  return (
    <section className="w-full bg-primary py-20 md:py-[80px] px-6">
      <div className="max-w-[860px] mx-auto">
        <div className="text-center">
          <p className="text-primary-foreground/70 text-xs tracking-[3px] uppercase font-body font-semibold">
            COMPARA E DECIDE
          </p>
          <h2
            className="text-primary-foreground font-heading font-extrabold mt-2"
            style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)", lineHeight: 1.1 }}
          >
            Canto estás pagando de máis?
          </h2>
          <p className="text-primary-foreground/70 font-body text-base mt-3">
            Selecciona o teu operador actual e descobre o que aforras ao ano con GaliFibra.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-10 bg-background rounded-2xl p-6 md:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.2)]"
        >
          <div className="grid md:grid-cols-2 gap-8">
            {/* LEFT */}
            <div className="space-y-6">
              {/* Operator */}
              <div>
                <label className="text-sm font-semibold text-foreground block mb-2 font-body">
                  O teu operador actual
                </label>
                <div className="flex flex-wrap gap-2">
                  {operators.map((o) => (
                    <button
                      key={o}
                      onClick={() => setOperator(o)}
                      className={`rounded-full px-[18px] py-2 text-sm font-body cursor-pointer transition-all duration-150 border-2 ${
                        operator === o
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-foreground border-border hover:border-primary/50"
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>

              {/* Services */}
              <div>
                <label className="text-sm font-semibold text-foreground block mb-2 font-body">
                  Que servizos tes contratados?
                </label>
                <div className="flex flex-wrap gap-2">
                  {services.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => toggle(s.key)}
                      className={`rounded-xl px-5 py-[10px] text-sm font-body cursor-pointer transition-all duration-150 border-2 ${
                        selected.has(s.key)
                          ? "bg-primary/10 text-primary border-primary"
                          : "text-muted-foreground border-border hover:border-primary/40"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price slider */}
              <div>
                <label className="text-sm font-semibold text-foreground block mb-2 font-body">
                  Canto pagas ao mes aproximadamente?
                </label>
                <input
                  type="range"
                  min={20}
                  max={150}
                  step={5}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer bg-border accent-primary"
                  style={{ accentColor: "hsl(var(--primary))" }}
                />
                <p className="text-center mt-3 font-heading font-bold text-primary" style={{ fontSize: "2rem" }}>
                  {price}€/mes
                </p>
              </div>
            </div>

            {/* RIGHT — RESULTS */}
            <div className="bg-primary/[0.04] border border-primary/15 rounded-xl p-7">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-xs text-muted-foreground font-body mb-1">Pagas agora</p>
                  <p className="font-heading font-bold text-muted-foreground line-through" style={{ fontSize: "1.4rem" }}>
                    {price}€/mes
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-body mb-1">Con GaliFibra</p>
                  <p className="font-heading font-extrabold text-primary" style={{ fontSize: "1.8rem" }}>
                    {gfPrice.toFixed(2)}€/mes
                  </p>
                </div>
              </div>

              <div className="h-px bg-border my-5" />

              {monthly > 0 ? (
                <div className="bg-primary rounded-[10px] p-4 mt-4 text-center">
                  <p className="text-primary-foreground/80 text-sm font-body">Aforras cada ano</p>
                  <p className="text-primary-foreground font-heading font-black" style={{ fontSize: "2.8rem" }}>
                    {annual.toFixed(0)}€
                  </p>
                  <p className="text-primary-foreground/70 text-sm font-body">
                    {monthly.toFixed(2)}€ ao mes · Suficiente para un bo capricho
                  </p>
                </div>
              ) : (
                <div className="bg-muted rounded-[10px] p-4 mt-4 text-center">
                  <p className="text-muted-foreground text-sm font-body">
                    Os nosos prezos son moi competitivos. Contacta con nós para ver que podemos facer por ti.
                  </p>
                </div>
              )}

              <p className="text-[#5bc993] text-sm font-semibold mt-4 text-center font-body">
                ✓ Instalación gratuíta · ✓ Router incluído · ✓ IVE incluído
              </p>
              <LegalNote color="dark" className="mt-2 text-center text-white/50" />

              <button
                onClick={() => document.getElementById("configurator")?.scrollIntoView({ behavior: "smooth" })}
                className="w-full mt-5 bg-primary text-primary-foreground font-heading font-bold rounded-full py-[14px] text-base cursor-pointer hover:bg-primary/90 transition-colors"
              >
                Contratar GaliFibra agora →
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SavingsCalculator;
