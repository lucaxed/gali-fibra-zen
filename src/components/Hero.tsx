import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import ImmersiveExperience from "./ImmersiveExperience";

const AnimatedCounter = ({ target }: { target: number }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let frame: number;
    const duration = 2000;
    const start = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return <span>{count}</span>;
};

const Hero = () => {
  const [immersiveOpen, setImmersiveOpen] = useState(false);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated gradient mesh */}
      <div className="absolute inset-0 gradient-mesh-bg animate-gradient-shift" style={{ backgroundSize: "200% 200%" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/30 to-background" />

      {/* Floating orbs */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-mint/20 blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full bg-sky/20 blur-3xl"
        animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10 container mx-auto px-6 text-center">
        {/* Distributor badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 glass-card px-4 py-2 mb-8 text-sm font-body text-muted-foreground"
        >
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          Distribuidores Oficiais Xanela
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-4xl sm:text-5xl md:text-7xl font-heading font-extrabold leading-tight mb-6 text-foreground"
        >
          A mellor fibra de Galicia,
          <br />
          <span className="text-gradient">dende o primeiro día</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 font-body"
        >
          Distribuidores Oficiais Xanela · Instalación en 48h · Sen sorpresas
        </motion.p>

        {/* Promo badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7 }}
          className="inline-block mb-10"
        >
          <div className="promo-pulse glass-card px-6 py-3 text-base font-heading font-bold text-foreground">
            🔥 Fibra 1000 Mb por só <span className="text-secondary">15€/mes</span> durante 12 meses
          </div>
        </motion.div>

        {/* Speed counter */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mb-10"
        >
          <div className="text-6xl md:text-8xl font-heading font-extrabold text-gradient">
            <AnimatedCounter target={1000} />
            <span className="text-2xl md:text-3xl ml-2">Mbps</span>
          </div>
          <p className="text-muted-foreground text-sm mt-2">Velocidade máxima dispoñible</p>
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Button
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-heading font-bold text-lg px-8 py-6 rounded-xl shadow-lg hover:shadow-xl transition-all"
            onClick={() => scrollTo("configurator")}
          >
            Configura o teu plan
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-border text-foreground hover:bg-muted font-heading font-bold text-lg px-8 py-6 rounded-xl"
            onClick={() => scrollTo("configurator")}
          >
            Ver tarifas
          </Button>
        </motion.div>

        {/* Immersive CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3 }}
          className="flex justify-center mt-6"
        >
          <button
            onClick={() => setImmersiveOpen(true)}
            className="shimmer-btn font-heading font-bold text-white text-base px-9 py-4 rounded-[50px] transition-all duration-300 hover:bg-white hover:text-black hover:scale-105"
            style={{ backgroundColor: "#000" }}
          >
            ¿Por qué GaliFibra? Descúbreo →
          </button>
        </motion.div>
      </div>

      <ImmersiveExperience open={immersiveOpen} onClose={() => setImmersiveOpen(false)} />
    </section>
  );
};

export default Hero;
