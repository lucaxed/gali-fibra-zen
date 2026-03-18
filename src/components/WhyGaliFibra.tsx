import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LegalNote from "./LegalNote";

/* ═══════════════════════════════════════════════
   SCENE 0 — BROKEN LOADING INTRO
   ═══════════════════════════════════════════════ */
const Scene0 = ({ onDone }: { onDone: () => void }) => {
  const [phase, setPhase] = useState(0);
  const [barWidth, setBarWidth] = useState(0);
  const [ping, setPing] = useState("847ms");
  const [speed, setSpeed] = useState("0.3 Mb");
  const [glitch, setGlitch] = useState(false);
  const [senSinal, setSenSinal] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [shatter, setShatter] = useState(false);
  const [flash, setFlash] = useState(false);
  const [spinnerPaused, setSpinnerPaused] = useState(false);

  useEffect(() => {
    // Loading bar animation
    const barInterval = setInterval(() => {
      setBarWidth((w) => Math.min(w + 1.6, 97));
    }, 40);

    const t1 = setTimeout(() => setPhase(1), 500);
    const t2 = setTimeout(() => {
      setPing("2341ms");
      setSpeed("0.1 Mb");
      setPhase(2);
    }, 1500);
    const t3 = setTimeout(() => setGlitch(true), 2000);
    const t4 = setTimeout(() => setGlitch(false), 2300);
    const t5 = setTimeout(() => setSenSinal(true), 2300);
    const t6 = setTimeout(() => setFrozen(true), 2600);
    const t7 = setTimeout(() => {
      setFrozen(false);
      setShatter(true);
      setFlash(true);
    }, 2900);
    const t8 = setTimeout(() => setFlash(false), 2950);
    const t9 = setTimeout(() => onDone(), 3300);

    // Spinner stutter
    const stutterInterval = setInterval(() => {
      setSpinnerPaused(Math.random() > 0.5);
    }, 200);

    return () => {
      clearInterval(barInterval);
      clearInterval(stutterInterval);
      [t1, t2, t3, t4, t5, t6, t7, t8, t9].forEach(clearTimeout);
    };
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{ background: flash ? "#fff" : "#000" }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
    >
      {/* Loading bar */}
      <div className="absolute top-0 left-0 w-full h-1" style={{ background: "#333" }}>
        <div
          className="h-full transition-all duration-100"
          style={{ width: `${barWidth}%`, background: "#5bc993" }}
        />
      </div>

      <div className={`flex flex-col items-center gap-4 ${glitch ? "animate-[glitch_0.1s_infinite]" : ""} ${shatter ? "animate-[shatter_0.4s_forwards]" : ""} ${frozen ? "opacity-50" : ""}`}>
        {phase >= 1 && !senSinal && (
          <>
            <p style={{ color: "#666", fontSize: "0.8rem", fontFamily: "monospace" }}>
              Conectando con servidor rural...
            </p>
            <div
              className="w-8 h-8 border-2 border-t-transparent rounded-full"
              style={{
                borderColor: "#5bc993",
                borderTopColor: "transparent",
                animation: "spin 1s linear infinite",
                animationPlayState: spinnerPaused ? "paused" : "running",
              }}
            />
            <div className="text-left" style={{ fontFamily: "monospace", color: "#666", fontSize: "0.75rem", lineHeight: 1.8 }}>
              <p>Ping: {ping} ⚠</p>
              <p>Velocidade: {speed} ↓</p>
              <p>Estado: BUSCANDO SINAL...</p>
              {phase >= 2 && (
                <p style={{ color: "#ff4444" }}>Operador: VODAFONE RURAL</p>
              )}
            </div>
          </>
        )}
        {senSinal && !shatter && (
          <p
            className="animate-[flicker_0.15s_infinite]"
            style={{ fontFamily: "Syne, sans-serif", fontWeight: 900, fontSize: "4rem", color: "#ff4444" }}
          >
            SEN SINAL
          </p>
        )}
      </div>
    </motion.div>
  );
};

/* ═══════════════════════════════════════════════
   SCENE 1 — WARP TUNNEL (canvas + scroll reactive)
   ═══════════════════════════════════════════════ */
const WarpTunnel = ({ containerRef }: { containerRef: React.RefObject<HTMLDivElement> }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const lineCount = isMobile ? 50 : 150;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const lines = Array.from({ length: lineCount }, () => ({
      angle: Math.random() * Math.PI * 2,
      z: Math.random() * 1000,
    }));

    let speed = 2;
    let lastScroll = 0;
    let targetSpeed = 2;
    let animId: number;

    const onScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const scrollVel = Math.abs(el.scrollTop - lastScroll);
      lastScroll = el.scrollTop;
      targetSpeed = 2 + scrollVel * 0.8;
    };

    const el = containerRef.current;
    el?.addEventListener("scroll", onScroll, { passive: true });

    const draw = () => {
      speed += (targetSpeed - speed) * 0.1;
      targetSpeed = Math.max(2, targetSpeed * 0.95);

      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      for (const line of lines) {
        line.z -= speed;
        if (line.z < 1) {
          line.z = 1000;
          line.angle = Math.random() * Math.PI * 2;
        }

        const scale = 600;
        const x = cx + (Math.cos(line.angle) * scale) / (line.z * 0.01);
        const y = cy + (Math.sin(line.angle) * scale) / (line.z * 0.01);
        const len = Math.max(2, (1000 - line.z) / line.z * 3);
        const opacity = Math.min(1, (1000 - line.z) / 500);
        const lw = line.z < 200 ? 2.5 : line.z < 500 ? 1.5 : 1;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(
          x - Math.cos(line.angle) * len,
          y - Math.sin(line.angle) * len
        );
        ctx.strokeStyle = `rgba(255,255,255,${opacity})`;
        ctx.lineWidth = lw;
        ctx.stroke();
      }

      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      el?.removeEventListener("scroll", onScroll);
    };
  }, [containerRef, lineCount]);

  return (
    <canvas
      ref={canvasRef}
      className="sticky top-0 left-0 w-screen h-screen"
      style={{ willChange: "transform" }}
    />
  );
};

const Scene1 = ({ containerRef }: { containerRef: React.RefObject<HTMLDivElement> }) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    const section = sectionRef.current;
    if (!el || !section) return;

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const sectionH = section.offsetHeight - window.innerHeight;
      const scrolled = -rect.top;
      setProgress(Math.max(0, Math.min(1, scrolled / sectionH)));
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [containerRef]);

  const block1Opacity = progress < 0.25 ? 1 : Math.max(0, 1 - (progress - 0.25) / 0.1);
  const block2Opacity = progress > 0.3 && progress < 0.55 ? Math.min(1, (progress - 0.3) / 0.1) : progress >= 0.55 ? Math.max(0, 1 - (progress - 0.55) / 0.1) : 0;
  const block3Opacity = progress > 0.6 ? Math.min(1, (progress - 0.6) / 0.1) : 0;

  return (
    <div ref={sectionRef} className="relative" style={{ minHeight: "200vh" }}>
      <WarpTunnel containerRef={containerRef} />

      {/* Text overlay */}
      <div className="sticky top-0 left-0 w-full h-screen flex items-center justify-center pointer-events-none" style={{ marginTop: "-100vh" }}>
        {/* Block 1 */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center" style={{ opacity: block1Opacity }}>
          <p style={{ color: "#5bc993", textTransform: "uppercase", letterSpacing: "6px", fontSize: "0.7rem", fontWeight: 600 }}>
            GALIFIBRA · FIBRA ÓPTICA · GALICIA
          </p>
          <p
            className="font-heading"
            style={{
              fontWeight: 900,
              color: "white",
              fontSize: "clamp(6rem,20vw,18rem)",
              letterSpacing: "-8px",
              lineHeight: 0.8,
            }}
          >
            1000
          </p>
          <p
            className="font-heading"
            style={{
              fontWeight: 900,
              color: "#5bc993",
              fontSize: "clamp(3rem,10vw,8rem)",
            }}
          >
            Mb
          </p>
        </div>

        {/* Block 2 */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center" style={{ opacity: block2Opacity }}>
          <p
            className="font-heading"
            style={{ fontWeight: 900, color: "white", fontSize: "clamp(4rem,12vw,10rem)" }}
          >
            15€<sup style={{ fontSize: "0.4em" }}>*</sup>
          </p>
          <p className="font-body" style={{ color: "rgba(255,255,255,0.6)", fontSize: "1.2rem" }}>
            /mes durante 12 meses
          </p>
          <p style={{ color: "#5bc993", fontSize: "1rem", marginTop: "8px" }}>
            Instalación gratuíta · Router incluído · En 48 horas
          </p>
        </div>

        {/* Block 3 */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center" style={{ opacity: block3Opacity }}>
          <p
            className="font-body"
            style={{
              color: "white",
              fontSize: "clamp(1.2rem,3vw,1.8rem)",
              lineHeight: 1.4,
              maxWidth: "600px",
            }}
          >
            Non é publicidade.
            <br />É fibra real.
            <br />No teu rural.
            <br />Agora.
          </p>
          <p className="font-body" style={{ color: "#5bc993", fontStyle: "italic", fontSize: "1rem", marginTop: "16px", maxWidth: "500px" }}>
            Mentres outros prometen cobertura, nós xa a instalamos en 30 concellos galegos.
          </p>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════
   SCENE 2 — BRUTAL COPY SLAM
   ═══════════════════════════════════════════════ */
const Scene2 = () => (
  <section className="min-h-screen flex items-center justify-center px-6 py-20" style={{ background: "#000" }}>
    <div className="max-w-6xl w-full flex flex-col lg:flex-row gap-12 lg:gap-20 items-center">
      {/* Block 1 — left */}
      <motion.div
        initial={{ x: -200, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="flex-1"
      >
        <p
          className="font-heading"
          style={{
            fontWeight: 900,
            fontSize: "clamp(3rem,9vw,8rem)",
            color: "white",
            lineHeight: 0.85,
            letterSpacing: "-3px",
          }}
        >
          SEN CORTES.
          <br />SEN ESCUSAS.
          <br />SEN LETRAS
          <br />PEQUENAS.
        </p>
        <p style={{ color: "#5bc993", fontSize: "1rem", marginTop: "16px" }} className="font-body">
          O que contratas é o que recibes. Sempre.
        </p>
      </motion.div>

      {/* Block 2 — right */}
      <motion.div
        initial={{ x: 200, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="flex-1"
      >
        <p
          className="font-heading"
          style={{
            fontWeight: 800,
            fontSize: "clamp(1.5rem,4vw,3.5rem)",
            color: "#5bc993",
            lineHeight: 1.1,
          }}
        >
          14.427
          <br />familias
          <br />xa confían
          <br />en nós.
        </p>
        <p className="font-body" style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.9rem", marginTop: "12px" }}>
          E cada semana somos máis.
        </p>
      </motion.div>
    </div>

    {/* Block 3 — bottom card */}
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: 0.6 }}
      className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[90%] max-w-[580px]"
      style={{
        background: "rgba(91,201,147,0.08)",
        border: "1px solid rgba(91,201,147,0.3)",
        borderRadius: "16px",
        padding: "24px 40px",
      }}
    >
      <p className="font-body text-center" style={{ color: "white", fontSize: "1.1rem" }}>
        Somos galegos. Os nosos técnicos coñecen as túas estradas. Cando hai un problema, non chamas a un call center en Madrid. Chamas ao teu veciño.
      </p>
    </motion.div>
  </section>
);

/* ═══════════════════════════════════════════════
   SCENE 3 — THE THREE POWERS
   ═══════════════════════════════════════════════ */
const PowerSection = ({
  watermark,
  borderColor,
  icon,
  headline,
  copy,
  stats,
  animContent,
  direction,
}: {
  watermark: string;
  borderColor: string;
  icon: React.ReactNode;
  headline: string;
  copy: string;
  stats: { value: string; label: string }[];
  animContent: React.ReactNode;
  direction: "left" | "right";
}) => (
  <motion.div
    initial={{ x: direction === "left" ? -100 : 100, opacity: 0 }}
    whileInView={{ x: 0, opacity: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 0.9 }}
    className="relative min-h-screen flex items-center overflow-hidden"
    style={{ background: "#000", borderLeft: `6px solid ${borderColor}` }}
  >
    {/* Watermark */}
    <p
      className="absolute font-heading select-none pointer-events-none"
      style={{
        fontWeight: 900,
        fontSize: "30vw",
        color: "white",
        opacity: 0.04,
        top: "50%",
        left: "50%",
        transform: "translate(-50%,-50%)",
        whiteSpace: "nowrap",
      }}
    >
      {watermark}
    </p>

    <div className="relative z-10 container mx-auto px-8 py-20 flex flex-col lg:flex-row items-center gap-12">
      <div className="flex-1 max-w-lg">
        <div className="mb-6">{icon}</div>
        <h3
          className="font-heading mb-6"
          style={{
            fontWeight: 900,
            color: "white",
            fontSize: "clamp(3rem,8vw,7rem)",
            lineHeight: 0.9,
          }}
          dangerouslySetInnerHTML={{ __html: headline }}
        />
        <p className="font-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: "1.1rem", maxWidth: "500px", lineHeight: 1.6 }}>
          {copy}
        </p>
        <div className="flex gap-8 mt-8 flex-wrap">
          {stats.map((s) => (
            <div key={s.value}>
              <p className="font-heading" style={{ fontWeight: 800, fontSize: "2rem", color: "#5bc993" }}>
                {s.value}
              </p>
              <p className="font-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.8rem" }}>
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1 flex justify-center">{animContent}</div>
    </div>
  </motion.div>
);

/* Animated fiber optic SVG */
const FiberAnim = () => (
  <svg viewBox="0 0 200 60" className="w-full max-w-xs">
    <line x1="10" y1="30" x2="190" y2="30" stroke="#5bc993" strokeWidth="3" strokeDasharray="8 6" className="animate-[tracePath_2s_linear_infinite]" />
    <circle cx="10" cy="30" r="5" fill="#5bc993" className="animate-pulse" />
    <circle cx="190" cy="30" r="5" fill="#5bc993" opacity="0.5" />
  </svg>
);

/* Signal bars */
const SignalBars = () => (
  <div className="flex items-end gap-2 h-24">
    {[1, 2, 3, 4, 5].map((i) => (
      <motion.div
        key={i}
        initial={{ height: 0 }}
        whileInView={{ height: `${i * 20}%` }}
        viewport={{ once: true }}
        transition={{ delay: i * 0.15, duration: 0.5 }}
        className="w-5 rounded-sm"
        style={{ background: "#7ec8e3", minHeight: 4, animation: "signal-pulse 2s ease-in-out infinite", animationDelay: `${i * 0.2}s` }}
      />
    ))}
  </div>
);

/* TV screen */
const TVScreen = () => (
  <div
    className="relative w-48 h-32 rounded-lg overflow-hidden"
    style={{ border: "3px solid #a78bfa", boxShadow: "0 0 30px rgba(167,139,250,0.3)" }}
  >
    <div className="absolute inset-0" style={{ background: "rgba(167,139,250,0.05)" }} />
    <div
      className="absolute inset-0"
      style={{
        background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(167,139,250,0.08) 2px, rgba(167,139,250,0.08) 4px)",
        animation: "scanline 1s linear infinite",
      }}
    />
  </div>
);

const Scene3 = () => (
  <>
    <PowerSection
      watermark="1000"
      borderColor="#5bc993"
      icon={<FiberAnim />}
      headline="FIBRA<br/>QUE<br/>VOA."
      copy="Simétrica. 1000 Mb de subida E de baixada. Para streaming 4K, gaming online, videoconferencias e toda a familia conectada ao mesmo tempo. Sen que nada vaia lento."
      stats={[
        { value: "1000 Mb", label: "simétricos" },
        { value: "48h", label: "instalación" },
        { value: "15€", label: "promo 12 meses" },
      ]}
      animContent={
        <div className="flex flex-col gap-3 w-full max-w-xs">
          {[100, 92, 85, 97, 88].map((w, i) => (
            <motion.div
              key={i}
              initial={{ width: 0 }}
              whileInView={{ width: `${w}%` }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.8 }}
              className="h-3 rounded-full"
              style={{ background: `hsl(152, ${50 + i * 3}%, ${40 + i * 5}%)` }}
            />
          ))}
        </div>
      }
      direction="left"
    />
    <PowerSection
      watermark="RURAL"
      borderColor="#7ec8e3"
      icon={<span className="text-4xl">📱</span>}
      headline="MÓBIL<br/>SEN<br/>MORTOS."
      copy="Cobertura Movistar, a mellor rede para o rural galego. Ilimitada de verdade. Sen zonas sen sinal. Desde 6,50€ ao mes. O teu móbil por fin vai funcionar como debe."
      stats={[
        { value: "4 tarifas", label: "Ilimitadas" },
        { value: "Movistar", label: "Cobertura" },
        { value: "6,50€", label: "dende" },
      ]}
      animContent={<SignalBars />}
      direction="right"
    />
    <PowerSection
      watermark="TV"
      borderColor="#a78bfa"
      icon={<span className="text-4xl">📺</span>}
      headline="TV<br/>DE<br/>VERDADE."
      copy="125 canles. Contido á carta. 4 dispositivos ao mesmo tempo. O primeiro deco é de balde. Non é televisión de segunda. É a mellor TV que houbo nunca no rural galego."
      stats={[
        { value: "+125", label: "canles" },
        { value: "4K", label: "calidade" },
        { value: "0€", label: "1er deco" },
      ]}
      animContent={<TVScreen />}
      direction="left"
    />
  </>
);

/* ═══════════════════════════════════════════════
   SCENE 4 — FINAL CTA
   ═══════════════════════════════════════════════ */
const Particles = () => {
  const particles = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        left: `${Math.random() * 100}%`,
        size: Math.random() * 1.5 + 1.5,
        duration: `${Math.random() * 4 + 4}s`,
        delay: `${Math.random() * 4}s`,
        opacity: Math.random() * 0.15 + 0.15,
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
            bottom: 0,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
            animation: `particle-float ${p.duration} ${p.delay} linear infinite`,
          }}
        />
      ))}
    </div>
  );
};

const Scene4 = ({ onClose }: { onClose: () => void }) => {
  const scrollTo = (id: string) => {
    onClose();
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 500);
  };

  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0d2b1e 0%, #030d07 50%, #0a1628 100%)", backgroundSize: "300% 300%", animation: "mesh-morph 10s ease infinite" }}
    >
      <Particles />
      <div className="relative z-10 text-center px-6" style={{ animation: "breathe 5s ease-in-out infinite" }}>
        <p style={{ color: "#5bc993", textTransform: "uppercase", letterSpacing: "6px", fontSize: "0.7rem", fontWeight: 600 }}>
          A DECISIÓN É SINXELA
        </p>
        <h2
          className="font-heading mt-4"
          style={{
            fontWeight: 900,
            color: "white",
            fontSize: "clamp(4rem,12vw,10rem)",
            lineHeight: 0.85,
            letterSpacing: "-4px",
          }}
        >
          Conéctate
          <br />agora.
        </h2>
        <p className="font-body mx-auto mt-6" style={{ color: "rgba(255,255,255,0.6)", fontSize: "1.1rem", maxWidth: "520px" }}>
          Instalación gratuíta. En 48 horas. Con técnicos locais que coñecen a túa zona. GaliFibra, distribuidores oficiais de Xanela, a fibra rural de Galicia.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mt-10">
          <button
            onClick={() => scrollTo("configurator")}
            className="font-heading cursor-pointer"
            style={{
              fontWeight: 700,
              color: "white",
              background: "linear-gradient(135deg, #2d9b67, #1a6b4a)",
              padding: "16px 40px",
              borderRadius: "50px",
              border: "none",
              fontSize: "1rem",
              boxShadow: "0 8px 30px rgba(45,155,103,0.5)",
              transition: "transform 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            Ver os nosos plans →
          </button>
          <a
            href="tel:+34612215904"
            className="font-heading"
            style={{
              fontWeight: 700,
              color: "white",
              background: "transparent",
              padding: "16px 40px",
              borderRadius: "50px",
              border: "2px solid white",
              fontSize: "1rem",
              textDecoration: "none",
              transition: "transform 0.2s",
            }}
          >
            📞 Chamar: 612 215 904
          </a>
        </div>

        <LegalNote color="dark" className="mt-6 text-center max-w-[500px] mx-auto text-white/45 leading-[1.5]" />

        <div className="flex flex-wrap justify-center gap-6 mt-8">
          {["✓ INSTALACIÓN EN 48H", "✓ SEN PERMANENCIA EN MÓBIL", "✓ SOPORTE LOCAL GALEGO", "✓ PREZOS CON IVE"].map((t) => (
            <span key={t} style={{ color: "#5bc993", fontSize: "0.78rem", fontWeight: 600, letterSpacing: "1px" }}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════════
   MAIN OVERLAY
   ═══════════════════════════════════════════════ */
interface WhyGaliFibraProps {
  open: boolean;
  onClose: () => void;
}

const WhyGaliFibra = ({ open, onClose }: WhyGaliFibraProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [introComplete, setIntroComplete] = useState(false);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      setIntroComplete(false);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleIntroDone = useCallback(() => setIntroComplete(true), []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.5 }}
          ref={containerRef}
          className="fixed inset-0 z-[9999]"
          style={{ background: "#000", overflowY: introComplete ? "scroll" : "hidden" }}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="fixed top-6 right-6 z-[10000] font-body cursor-pointer"
            style={{
              color: "white",
              background: "rgba(0,0,0,0.6)",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "50px",
              padding: "8px 18px",
              fontSize: "0.9rem",
            }}
          >
            ✕ Saír
          </button>

          <AnimatePresence>
            {!introComplete && <Scene0 onDone={handleIntroDone} />}
          </AnimatePresence>

          {introComplete && (
            <>
              <Scene1 containerRef={containerRef as React.RefObject<HTMLDivElement>} />
              <Scene2 />
              <Scene3 />
              <Scene4 onClose={onClose} />
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WhyGaliFibra;
