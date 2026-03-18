import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import ScrollReveal from "./ScrollReveal";
import LegalNote from "./LegalNote";
import {
  fibraPlans, tvPlans, tvAddons, mobilePlans, fixoPlans, satellitePlans,
  DECODER_EXTRA_PRICE,
  type FibraPlan, type TvPlan, type MobilePlan,
} from "@/constants/plans";

interface Selection {
  fibra: FibraPlan | null;
  tv: TvPlan | null;
  tvAddons: string[];
  extraDecoders: number;
  mobileLines: MobilePlan[];
  fixo: boolean;
  satellite: boolean;
  noFibraCoverage: boolean;
}

const initial: Selection = {
  fibra: null, tv: null, tvAddons: [], extraDecoders: 0,
  mobileLines: [], fixo: false, satellite: false, noFibraCoverage: false,
};

const steps = ["Fibra", "TV", "Móbil", "Fixo"];

const PlanConfigurator = ({ onContract }: { onContract: (sel: Selection) => void }) => {
  const [sel, setSel] = useState<Selection>(initial);
  const [step, setStep] = useState(0);

  const total = () => {
    let t = 0;
    if (sel.fibra) t += sel.fibra.promo ? sel.fibra.promo.price : sel.fibra.price;
    if (sel.tv) t += sel.tv.price;
    sel.tvAddons.forEach(id => {
      const a = tvAddons.find(x => x.id === id);
      if (a) t += a.price;
    });
    t += sel.extraDecoders * DECODER_EXTRA_PRICE;
    sel.mobileLines.forEach(l => { t += l.price; });
    if (sel.fixo) t += fixoPlans[0].price;
    if (sel.satellite) t += satellitePlans[0].price;
    return t;
  };

  const regularTotal = () => {
    let t = 0;
    if (sel.fibra) t += sel.fibra.regularPrice;
    if (sel.tv) t += sel.tv.price;
    sel.tvAddons.forEach(id => {
      const a = tvAddons.find(x => x.id === id);
      if (a) t += a.price;
    });
    t += sel.extraDecoders * DECODER_EXTRA_PRICE;
    sel.mobileLines.forEach(l => { t += l.price; });
    if (sel.fixo) t += fixoPlans[0].price;
    if (sel.satellite) t += satellitePlans[0].price;
    return t;
  };

  const savings = regularTotal() - total();

  const addMobileLine = (plan: MobilePlan) => {
    if (sel.mobileLines.length < 4) setSel(s => ({ ...s, mobileLines: [...s.mobileLines, plan] }));
  };
  const removeMobileLine = (idx: number) => {
    setSel(s => ({ ...s, mobileLines: s.mobileLines.filter((_, i) => i !== idx) }));
  };

  const cardClass = (selected: boolean) =>
    `glass-card-hover cursor-pointer p-5 ${selected ? "ring-2 ring-primary border-primary/40" : ""}`;

  return (
    <section id="configurator" className="py-20 md:py-32">
      <div className="container mx-auto px-6">
        <ScrollReveal>
          <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-center mb-4">
            Configura o teu <span className="text-gradient">paquete ideal</span>
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto">
            Paso a paso, sen complicacións. Escolle o que necesitas e leva o mellor prezo.
          </p>
        </ScrollReveal>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Steps */}
          <div className="lg:col-span-2">
            {/* Step tabs */}
            <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
              {steps.map((s, i) => (
                <button
                  key={s}
                  onClick={() => setStep(i)}
                  className={`px-4 py-2 rounded-lg font-heading font-bold text-sm transition-all whitespace-nowrap ${
                    step === i ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {i + 1}. {s}
                </button>
              ))}
            </div>

            {/* No coverage toggle */}
            <div className="flex items-center gap-3 mb-6 glass-card p-4">
              <Switch
                checked={sel.noFibraCoverage}
                onCheckedChange={v => setSel(s => ({ ...s, noFibraCoverage: v, satellite: v, fibra: v ? null : s.fibra }))}
              />
              <span className="text-sm font-body text-muted-foreground">Non teño cobertura de fibra</span>
            </div>

            <AnimatePresence mode="wait">
              {/* STEP 0: Fibra */}
              {step === 0 && !sel.noFibraCoverage && (
                <motion.div key="fibra" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="grid sm:grid-cols-2 gap-4">
                  {fibraPlans.map(plan => (
                    <div key={plan.id} className={cardClass(sel.fibra?.id === plan.id)} onClick={() => setSel(s => ({ ...s, fibra: plan }))}>
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-heading font-bold text-lg">{plan.speed}</h3>
                        {plan.promo && <Badge className="bg-secondary text-secondary-foreground promo-pulse text-xs">🔥 Promo</Badge>}
                      </div>
                      <div className="flex items-baseline gap-2">
                        {plan.promo ? (
                          <>
                            <span className="text-3xl font-heading font-extrabold text-foreground">{plan.promo.price}€</span>
                            <span className="text-sm text-muted-foreground line-through">{plan.regularPrice}€</span>
                          </>
                        ) : (
                          <>
                            <span className="text-3xl font-heading font-extrabold text-foreground">{plan.price}€</span>
                            {plan.price !== plan.regularPrice && <span className="text-sm text-muted-foreground line-through">{plan.regularPrice}€</span>}
                          </>
                        )}
                        <span className="text-sm text-muted-foreground">/mes</span>
                      </div>
                      {plan.promo && <p className="text-xs text-muted-foreground mt-2">durante {plan.promo.duration}</p>}
                      {plan.promo && plan.promo.price === 15 && <LegalNote color="light" className="mt-1.5" />}
                    </div>
                  ))}
                </motion.div>
              )}

              {step === 0 && sel.noFibraCoverage && (
                <motion.div key="satellite" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className={`${cardClass(sel.satellite)} max-w-md`}>
                    <h3 className="font-heading font-bold text-lg mb-2">📡 Satélite</h3>
                    <p className="text-sm text-muted-foreground mb-3">{satellitePlans[0].speed}</p>
                    <span className="text-3xl font-heading font-extrabold">{satellitePlans[0].price}€</span>
                    <span className="text-sm text-muted-foreground">/mes</span>
                  </div>
                </motion.div>
              )}

              {/* STEP 1: TV */}
              {step === 1 && (
                <motion.div key="tv" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  {/* TV Promo badge */}
                  <div className="glass-card p-3 mb-6 text-center">
                    <p className="text-sm font-heading font-bold text-foreground">
                      📺 TV Básica GRATIS 3 meses para clientes de fibra ou móbil · Despois 4,50€ · Sen permanencia
                    </p>
                  </div>
                  <div className="flex items-center gap-3 mb-6">
                    <Switch checked={!!sel.tv} onCheckedChange={v => !v && setSel(s => ({ ...s, tv: null, tvAddons: [], extraDecoders: 0 }))} />
                    <span className="font-body text-sm">Engadir TV</span>
                  </div>
                  {sel.tv !== undefined && (
                    <>
                      <div className="grid sm:grid-cols-3 gap-4 mb-6">
                        {tvPlans.map(plan => (
                          <div key={plan.id} className={cardClass(sel.tv?.id === plan.id)} onClick={() => setSel(s => ({ ...s, tv: plan }))}>
                            <h3 className="font-heading font-bold mb-1">{plan.name}</h3>
                            <p className="text-sm text-muted-foreground mb-1">{plan.channels}</p>
                            <p className="text-xs text-muted-foreground mb-2">4 dispositivos simultáneos</p>
                            <span className="text-2xl font-heading font-extrabold">{plan.price}€</span>
                            <span className="text-sm text-muted-foreground">/mes</span>
                          </div>
                        ))}
                      </div>
                      {sel.tv && (
                        <>
                          <h4 className="font-heading font-bold text-sm mb-3 text-muted-foreground">Canles adicionais</h4>
                          <div className="flex flex-wrap gap-3 mb-6">
                            {tvAddons.map(addon => (
                              <button
                                key={addon.id}
                                onClick={() => setSel(s => ({
                                  ...s,
                                  tvAddons: s.tvAddons.includes(addon.id)
                                    ? s.tvAddons.filter(x => x !== addon.id)
                                    : [...s.tvAddons, addon.id],
                                }))}
                                className={`px-4 py-2 rounded-lg text-sm font-body transition-all ${
                                  sel.tvAddons.includes(addon.id)
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                                }`}
                              >
                                {addon.name} +{addon.price}€
                              </button>
                            ))}
                          </div>
                          <div className="flex items-center gap-4 glass-card p-4">
                            <span className="text-sm font-body">Descodificadores extra:</span>
                            <button className="w-8 h-8 rounded-md bg-muted flex items-center justify-center" onClick={() => setSel(s => ({ ...s, extraDecoders: Math.max(0, s.extraDecoders - 1) }))}>−</button>
                            <span className="font-heading font-bold">{sel.extraDecoders}</span>
                            <button className="w-8 h-8 rounded-md bg-muted flex items-center justify-center" onClick={() => setSel(s => ({ ...s, extraDecoders: s.extraDecoders + 1 }))}>+</button>
                            <span className="text-xs text-muted-foreground">(1º gratis, +3€/ud)</span>
                          </div>
                        </>
                      )}
                    </>
                  )}
                </motion.div>
              )}

              {/* STEP 2: Mobile */}
              {step === 2 && (
                <motion.div key="mobile" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <p className="text-sm text-muted-foreground mb-4">Cobertura rede Movistar. Engade ata 4 liñas.</p>
                  <div className="grid sm:grid-cols-2 gap-4 mb-6">
                    {mobilePlans.map(plan => (
                      <div key={plan.id} className="glass-card-hover p-5 cursor-pointer" onClick={() => addMobileLine(plan)}>
                        <h3 className="font-heading font-bold mb-1">Ilimitada + {plan.data}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{plan.minutes}</p>
                        <span className="text-2xl font-heading font-extrabold">{plan.price}€</span>
                        <span className="text-sm text-muted-foreground">/mes</span>
                      </div>
                    ))}
                  </div>
                  {sel.mobileLines.length > 0 && (
                    <div className="glass-card p-4">
                      <h4 className="font-heading font-bold text-sm mb-3">Liñas engadidas ({sel.mobileLines.length}/4)</h4>
                      {sel.mobileLines.map((line, i) => (
                        <div key={i} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                          <span className="text-sm">Liña {i + 1}: Ilimitada + {line.data}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold">{line.price}€/mes</span>
                            <button onClick={() => removeMobileLine(i)} className="text-destructive text-sm hover:underline">Eliminar</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 3: Fixo */}
              {step === 3 && (
                <motion.div key="fixo" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="flex items-center gap-3 mb-6">
                    <Switch checked={sel.fixo} onCheckedChange={v => setSel(s => ({ ...s, fixo: v }))} />
                    <span className="font-body text-sm">Engadir liña fixa</span>
                  </div>
                  {sel.fixo && (
                    <div className="glass-card p-5 max-w-md">
                      <h3 className="font-heading font-bold mb-2">📞 Liña fixa</h3>
                      <p className="text-sm text-muted-foreground mb-3">{fixoPlans[0].description}</p>
                      <span className="text-3xl font-heading font-extrabold">{fixoPlans[0].price}€</span>
                      <span className="text-sm text-muted-foreground">/mes</span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              <Button variant="outline" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} className="rounded-xl">
                Anterior
              </Button>
              <Button onClick={() => setStep(s => Math.min(3, s + 1))} disabled={step === 3} className="bg-primary text-primary-foreground rounded-xl">
                Seguinte
              </Button>
            </div>
          </div>

          {/* Sticky summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 glass-card p-6">
              <h3 className="font-heading font-bold text-lg mb-4">Resumo do paquete</h3>
              <div className="space-y-3 text-sm font-body">
                {sel.fibra && (
                  <div className="flex justify-between">
                    <span>Fibra {sel.fibra.speed}</span>
                    <span className="font-bold">{sel.fibra.promo ? sel.fibra.promo.price : sel.fibra.price}€</span>
                  </div>
                )}
                {sel.satellite && (
                  <div className="flex justify-between">
                    <span>Satélite {satellitePlans[0].speed}</span>
                    <span className="font-bold">{satellitePlans[0].price}€</span>
                  </div>
                )}
                {sel.tv && (
                  <div className="flex justify-between">
                    <span>TV {sel.tv.name}</span>
                    <span className="font-bold">{sel.tv.price}€</span>
                  </div>
                )}
                {sel.tvAddons.map(id => {
                  const a = tvAddons.find(x => x.id === id);
                  return a ? (
                    <div key={id} className="flex justify-between text-muted-foreground">
                      <span>+ {a.name}</span>
                      <span>{a.price}€</span>
                    </div>
                  ) : null;
                })}
                {sel.extraDecoders > 0 && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>{sel.extraDecoders} desco. extra</span>
                    <span>{sel.extraDecoders * DECODER_EXTRA_PRICE}€</span>
                  </div>
                )}
                {sel.mobileLines.map((l, i) => (
                  <div key={i} className="flex justify-between">
                    <span>Móbil {l.data}</span>
                    <span className="font-bold">{l.price}€</span>
                  </div>
                ))}
                {sel.fixo && (
                  <div className="flex justify-between">
                    <span>Fixo</span>
                    <span className="font-bold">{fixoPlans[0].price}€</span>
                  </div>
                )}
              </div>

              <div className="border-t border-border mt-4 pt-4">
                <div className="flex justify-between items-baseline">
                  <span className="font-heading font-bold text-lg">Total</span>
                  <motion.span
                    key={total()}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                    className="text-3xl font-heading font-extrabold text-foreground"
                  >
                    {total().toFixed(2)}€
                    <span className="text-sm font-normal text-muted-foreground">/mes</span>
                  </motion.span>
                </div>
                {savings > 0 && (
                  <Badge className="mt-2 bg-secondary/20 text-secondary-foreground border-secondary/30">
                    Aforras {savings.toFixed(2)}€/mes
                  </Badge>
                )}
              </div>

              <Button
                className="w-full mt-6 bg-primary text-primary-foreground font-heading font-bold py-6 rounded-xl text-lg hover:bg-primary/90 transition-all"
                disabled={!sel.fibra && !sel.satellite}
                onClick={() => onContract(sel)}
              >
                Contratar este paquete
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlanConfigurator;
export type { Selection };
