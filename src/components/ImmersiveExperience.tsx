import { useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ═══════════════════════════════════════════════
   SCENE 1 — VELOCIDADE (lightspeed lines)
   ═══════════════════════════════════════════════ */

const LightspeedLines = () => {
  const lines = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        top: `${Math.random() * 100}%`,
        width: `${Math.random() * 30 + 10}%`,
        opacity: Math.random() * 0.5 + 0.15,
        duration: `${Math.random() * 0.5 + 0.3}s`,
        delay: `${Math.random() * 2}s`,
        key: i,
      })),
    []
  );
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {lines.map((l) => (
        <div
          key={l.key}
          className="absolute h-px bg-white"
          style={{
            top: l.top,
            width: l.width,
            opacity: l.opacity,
            animation: `lightspeed-line ${l.duration} ${l.delay} linear infinite`,
          }}
        />
      ))}
    </div>
  );
};

const SceneVelocidade = () => (
  <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
    <LightspeedLines />
    <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="uppercase tracking-[4px] text-[0.75rem] mb-6"
        style={{ color: "#5bc993" }}
      >
        FIBRA ÓPTICA SIMÉTRICA
      </motion.p>

      <motion.h2
        initial={{ y: -100, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="font-heading font-[800] text-white leading-[0.9]"
        style={{ fontSize: "clamp(4rem, 12vw, 10rem)", letterSpacing: "-4px" }}
      >
        1000
      </motion.h2>

      <motion.p
        initial={{ x: -80, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.3 }}
        className="font-heading font-[800] text-white"
        style={{ fontSize: "clamp(2rem, 6vw, 5rem)" }}
      >
        Megabits.
      </motion.p>

      <motion.p
        initial={{ scale: 0.5, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.6, type: "spring", stiffness: 200 }}
        className="font-heading font-[800]"
        style={{ fontSize: "clamp(2rem, 6vw, 5rem)", color: "#5bc993" }}
      >
        Por 15€.
      </motion.p>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.9 }}
        className="font-body text-white/60 mt-8 mx-auto max-w-[500px]"
        style={{ fontSize: "1.1rem" }}
      >
        Non é publicidade. É fibra real, simétrica, instalada na túa casa en menos de 48 horas. Sen letras pequenas.
      </motion.p>
    </div>
  </section>
);

/* ═══════════════════════════════════════════════
   SCENE 2 — RURAL (Galicia map + dots)
   ═══════════════════════════════════════════════ */

const GaliciaMap = () => {
  const dots = useMemo(
    () => [
      { cx: 85, cy: 120 }, { cx: 140, cy: 90 }, { cx: 200, cy: 110 },
      { cx: 110, cy: 170 }, { cx: 170, cy: 160 }, { cx: 230, cy: 150 },
      { cx: 130, cy: 220 }, { cx: 190, cy: 210 }, { cx: 250, cy: 180 },
      { cx: 160, cy: 260 }, { cx: 100, cy: 280 }, { cx: 220, cy: 240 },
    ],
    []
  );

  return (
    <svg viewBox="0 0 320 360" className="w-full max-w-[400px] mx-auto">
      {/* Simplified Galicia outline */}
      <motion.path
        d="M80,60 C60,50 40,80 50,120 C55,150 45,180 50,210 C55,240 60,260 80,290 C90,310 110,330 140,340 C170,345 200,330 220,310 C240,290 260,260 270,230 C280,200 275,170 260,140 C250,120 240,100 220,80 C200,65 170,55 150,55 C130,52 100,55 80,60 Z"
        fill="none"
        stroke="#1a6b4a"
        strokeWidth="2"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2, ease: "easeInOut" }}
      />
      {/* Network trace line */}
      <motion.polyline
        points={dots.map((d) => `${d.cx},${d.cy}`).join(" ")}
        fill="none"
        stroke="#5bc993"
        strokeWidth="1.5"
        strokeDasharray="1000"
        style={{ strokeDashoffset: 1000 }}
        initial={{ strokeDashoffset: 1000 }}
        whileInView={{ strokeDashoffset: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 3, delay: 1, ease: "easeInOut" }}
      />
      {/* Coverage dots */}
      {dots.map((d, i) => (
        <g key={i}>
          <motion.circle
            cx={d.cx}
            cy={d.cy}
            r="3"
            fill="#5bc993"
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 1 + i * 0.2, duration: 0.4 }}
          />
          <motion.circle
            cx={d.cx}
            cy={d.cy}
            r="3"
            fill="none"
            stroke="#5bc993"
            strokeWidth="1"
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 3, opacity: [0, 1, 0] }}
            viewport={{ once: true }}
            transition={{ delay: 1.1 + i * 0.2, duration: 0.8 }}
          />
        </g>
      ))}
    </svg>
  );
};

const SceneRural = () => (
  <section
    className="relative min-h-screen flex items-center overflow-hidden"
    style={{ backgroundColor: "#050f08" }}
  >
    {/* Radial pulse glow */}
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        background: "radial-gradient(circle at 50% 50%, rgba(91,201,147,0.15) 0%, transparent 60%)",
        animation: "radial-pulse 4s ease-in-out infinite",
      }}
    />

    <div className="relative z-10 container mx-auto px-6 grid md:grid-cols-2 gap-12 items-center py-20">
      {/* Left */}
      <motion.div
        initial={{ x: -80, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <p className="uppercase tracking-[4px] text-[0.75rem] mb-4" style={{ color: "#5bc993" }}>
          ONDE OUTROS NON CHEGAN
        </p>
        <h2
          className="font-heading font-[800] text-white leading-[0.95]"
          style={{ fontSize: "clamp(3rem, 7vw, 6rem)" }}
        >
          O rural
          <br />
          merece
          <br />
          o mellor.
        </h2>
        <p className="font-body text-white/70 mt-5 max-w-[380px]" style={{ fontSize: "1rem" }}>
          Levamos fibra óptica ata onde as grandes operadoras din que é imposible. Porque somos
          galegos, traballamos en Galicia, e coñecemos cada recuncho da túa zona.
        </p>
      </motion.div>

      {/* Right — Map */}
      <motion.div
        initial={{ x: 80, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="flex flex-col items-center"
      >
        <GaliciaMap />
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 3.5 }}
          className="mt-6 text-center text-sm"
          style={{ color: "#5bc993" }}
        >
          30 concellos. 900 direccións. E crecendo.
        </motion.p>
      </motion.div>
    </div>
  </section>
);

/* ═══════════════════════════════════════════════
   SCENE 3 — OS TRES PODERES (slabs)
   ═══════════════════════════════════════════════ */

const SpeedBars = () => (
  <div className="flex flex-col gap-2 w-full max-w-[200px]">
    {[80, 85, 90, 95, 100].map((w, i) => (
      <motion.div
        key={i}
        className="h-3 rounded-full"
        style={{ backgroundColor: `hsl(152, ${50 + i * 5}%, ${40 + i * 5}%)` }}
        initial={{ width: 0 }}
        whileInView={{ width: `${w}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.3 + i * 0.15, ease: "easeOut" }}
      />
    ))}
  </div>
);

const SignalBars = () => (
  <div className="flex items-end gap-1.5 h-16">
    {[20, 35, 50, 70, 100].map((h, i) => (
      <motion.div
        key={i}
        className="w-4 rounded-sm"
        style={{
          backgroundColor: "#7ec8e3",
          animation: `signal-pulse 1.5s ${i * 0.2}s ease-in-out infinite`,
        }}
        initial={{ height: 0 }}
        whileInView={{ height: `${h}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.3 + i * 0.15 }}
      />
    ))}
  </div>
);

const TvScreen = () => (
  <div className="relative w-40 h-28 border-2 border-[#a78bfa] rounded-lg overflow-hidden">
    <div
      className="absolute inset-0 bg-[#a78bfa]/10"
      style={{
        boxShadow: "inset 0 0 30px rgba(167,139,250,0.3)",
      }}
    />
    <div
      className="absolute inset-0 opacity-20"
      style={{
        background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(167,139,250,0.15) 2px, rgba(167,139,250,0.15) 4px)",
        animation: "scanline 3s linear infinite",
      }}
    />
  </div>
);

const slabs = [
  {
    borderColor: "#5bc993",
    bigNumber: "×10",
    bigColor: "#5bc993",
    icon: "🌐",
    title: "Fibra que voas",
    body: "Simétrica. Sen cortes. Sen excusas. O mesmo para subir que para baixar. Para traballar, para o gaming, para o streaming en 4K con toda a familia conectada.",
    visual: <SpeedBars />,
    fromX: -60,
  },
  {
    borderColor: "#7ec8e3",
    bigNumber: "∞",
    bigColor: "#7ec8e3",
    icon: "📱",
    title: "Móbil con alma",
    body: "Cobertura Movistar, a mellor rede para o rural galego. Ilimitada de verdade. Desde 6,50€. Sen permanencia agresiva, sen sorpresas.",
    visual: <SignalBars />,
    fromX: 60,
  },
  {
    borderColor: "#a78bfa",
    bigNumber: "4K",
    bigColor: "#a78bfa",
    icon: "📺",
    title: "TV que impresiona",
    body: "Máis de 125 canles, contido á carta, 4 dispositivos simultáneos. O primeiro deco é de balde. Para o salón, para o cuarto, para onde queiras.",
    visual: <TvScreen />,
    fromX: -60,
  },
];

const SceneTresPoderes = () => (
  <section className="min-h-screen py-20" style={{ backgroundColor: "#000" }}>
    <div className="container mx-auto px-6 space-y-6">
      {slabs.map((s, i) => (
        <motion.div
          key={i}
          initial={{ x: s.fromX, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative min-h-[40vh] flex items-center rounded-2xl overflow-hidden"
          style={{ borderLeft: `8px solid ${s.borderColor}`, backgroundColor: "rgba(255,255,255,0.03)" }}
        >
          {/* Background big number */}
          <span
            className="absolute left-6 font-heading font-[900] pointer-events-none select-none"
            style={{
              fontSize: "clamp(5rem, 15vw, 12rem)",
              color: s.bigColor,
              opacity: 0.08,
              lineHeight: 1,
            }}
          >
            {s.bigNumber}
          </span>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between w-full px-8 md:px-12 py-10 gap-8">
            <div className="max-w-lg">
              <p className="text-3xl mb-3">{s.icon}</p>
              <h3 className="font-heading font-[800] text-white text-2xl md:text-[2.5rem] mb-4">
                {s.title}
              </h3>
              <p className="font-body text-white/70 leading-relaxed">{s.body}</p>
            </div>
            <div className="flex-shrink-0">{s.visual}</div>
          </div>
        </motion.div>
      ))}
    </div>
  </section>
);

/* ═══════════════════════════════════════════════
   SCENE 4 — PECHE / CTA FINAL
   ═══════════════════════════════════════════════ */

const Particles = () => {
  const particles = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        left: `${Math.random() * 100}%`,
        size: Math.random() * 2 + 1,
        duration: `${Math.random() * 8 + 6}s`,
        delay: `${Math.random() * 6}s`,
        key: i,
      })),
    []
  );
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <div
          key={p.key}
          className="absolute rounded-full bg-white"
          style={{
            left: p.left,
            bottom: "-10px",
            width: p.size,
            height: p.size,
            opacity: 0.2,
            animation: `particle-float ${p.duration} ${p.delay} linear infinite`,
          }}
        />
      ))}
    </div>
  );
};

interface SceneCtaProps {
  onClose: () => void;
}

const SceneCta = ({ onClose }: SceneCtaProps) => {
  const scrollToPlans = () => {
    onClose();
    setTimeout(() => {
      document.getElementById("configurator")?.scrollIntoView({ behavior: "smooth" });
    }, 500);
  };

  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #0d2b1e 0%, #0a1628 50%, #0d2b1e 100%)",
        backgroundSize: "400% 400%",
        animation: "mesh-morph 8s ease infinite",
      }}
    >
      <Particles />
      <div className="relative z-10 text-center px-6" style={{ animation: "breathe 4s ease-in-out infinite" }}>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="uppercase tracking-[4px] text-[0.75rem] mb-6"
          style={{ color: "#5bc993" }}
        >
          SEN RISCOS
        </motion.p>

        <motion.h2
          initial={{ y: 40, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="font-heading font-[900] text-white leading-[0.95] mb-8"
          style={{ fontSize: "clamp(3rem, 8vw, 7rem)" }}
        >
          Conéctate
          <br />
          agora.
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="font-body text-white/65 max-w-[480px] mx-auto mb-10"
          style={{ fontSize: "1.05rem" }}
        >
          Instalación gratuíta. Técnicos locais. En 48 horas. Con GaliFibra, distribuidores
          oficiais de Xanela, a fibra rural de Galicia.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="flex flex-col items-center gap-4"
        >
          <button
            onClick={scrollToPlans}
            className="font-heading font-bold text-lg px-10 py-4 rounded-xl transition-all"
            style={{ backgroundColor: "#5bc993", color: "#000" }}
          >
            Ver os nosos plans →
          </button>
          <a
            href="tel:612215904"
            className="font-heading font-bold text-base px-8 py-3 rounded-xl border-2 border-white/40 text-white hover:bg-white/10 transition-all"
          >
            Chamar agora: 612 215 904
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1 }}
          className="mt-10 uppercase tracking-[2px]"
          style={{ color: "#5bc993", fontSize: "0.8rem" }}
        >
          ✓ Sen permanencia mínima en móbil · ✓ Instalación en 48h · ✓ Soporte local galego
        </motion.div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════════
   MAIN OVERLAY
   ═══════════════════════════════════════════════ */

interface ImmersiveExperienceProps {
  open: boolean;
  onClose: () => void;
}

const ImmersiveExperience = ({ open, onClose }: ImmersiveExperienceProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed inset-0 z-[9999]"
          style={{ backgroundColor: "#000" }}
        >
          {/* Exit button — always visible */}
          <button
            onClick={onClose}
            className="fixed top-6 right-6 z-[10000] font-heading font-bold text-sm text-white px-4 py-2 rounded-full transition-all hover:bg-white/20"
            style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
          >
            ✕ Saír
          </button>

          {/* Scrollable container */}
          <div ref={scrollRef} className="h-full overflow-y-auto">
            <SceneVelocidade />
            <SceneRural />
            <SceneTresPoderes />
            <SceneCta onClose={onClose} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ImmersiveExperience;
