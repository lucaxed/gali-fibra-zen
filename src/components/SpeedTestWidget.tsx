import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

type TestState = "idle" | "testing" | "done" | "error";

const SpeedTestWidget = () => {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<TestState>("idle");
  const [speed, setSpeed] = useState(0);
  const [progress, setProgress] = useState(0);

  const runTest = async () => {
    setState("testing");
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => Math.min(p + 2, 95));
    }, 60);
    try {
      const start = performance.now();
      const response = await fetch("https://speed.cloudflare.com/__down?bytes=5000000");
      const blob = await response.blob();
      const end = performance.now();
      clearInterval(interval);
      const durationSeconds = (end - start) / 1000;
      const bitsLoaded = blob.size * 8;
      const speedMbps = parseFloat((bitsLoaded / durationSeconds / 1000000).toFixed(1));
      setSpeed(speedMbps);
      setProgress(100);
      setState("done");
    } catch {
      clearInterval(interval);
      setState("error");
    }
  };

  const multiplier = speed > 0 ? Math.round(1000 / speed) : 0;
  const circumference = 2 * Math.PI * 46;
  const dashOffset = circumference - (circumference * progress) / 100;

  const verdict = () => {
    if (speed < 50) return { text: `⚠️ A túa conexión é lenta. Con GaliFibra terías ${multiplier}x máis velocidade.`, color: "#ef4444" };
    if (speed <= 200) return { text: `📈 Conexión media. GaliFibra dáche ${multiplier}x máis.`, color: "#f59e0b" };
    return { text: "✅ Non está mal! Pero GaliFibra dáche fibra simétrica a 1000 Mb.", color: "hsl(var(--primary))" };
  };

  return (
    <>
      {/* Floating pill */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed z-[500] right-6 bottom-20 bg-primary text-primary-foreground font-heading font-bold text-sm rounded-full px-[18px] py-[10px] cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.2)] hover:shadow-[0_4px_30px_hsl(152,62%,26%,0.6)] transition-shadow animate-[widget-pulse_2s_ease-in-out_infinite] max-sm:right-4 max-sm:bottom-[100px]"
      >
        ⚡ Proba a túa velocidade
      </button>

      {/* Expanded card */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="fixed z-[500] right-6 bottom-36 w-80 bg-background rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.2)] p-6 max-sm:right-4 max-sm:bottom-[160px] max-sm:w-[calc(100vw-32px)]"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-heading font-bold text-base text-foreground">Test de velocidade</h4>
              <button onClick={() => setOpen(false)} className="bg-transparent border-none cursor-pointer text-muted-foreground hover:text-foreground" aria-label="Pechar">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Gauge */}
            <div className="flex justify-center mb-4">
              <div className="relative w-[120px] h-[120px]">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle cx="60" cy="60" r="46" fill="none" stroke="hsl(var(--border))" strokeWidth="8" />
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  {state === "idle" && <span className="text-muted-foreground text-sm font-body">—</span>}
                  {state === "testing" && <span className="text-muted-foreground text-sm font-body animate-pulse">...</span>}
                  {state === "done" && (
                    <>
                      <span className="font-heading font-extrabold text-primary" style={{ fontSize: "1.4rem" }}>{speed}</span>
                      <span className="text-xs text-muted-foreground font-body">Mb/s</span>
                    </>
                  )}
                  {state === "error" && <span className="text-destructive text-xs font-body">Erro</span>}
                </div>
              </div>
            </div>

            {state === "idle" && (
              <button onClick={runTest} className="w-full bg-primary text-primary-foreground font-heading font-bold rounded-lg py-3 cursor-pointer hover:bg-primary/90 transition-colors">
                Iniciar test ⚡
              </button>
            )}

            {state === "testing" && (
              <p className="text-center text-sm text-muted-foreground font-body">Medindo...</p>
            )}

            {state === "done" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground font-body">A túa velocidade</p>
                    <p className="font-heading font-bold text-foreground">{speed} Mb/s</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-body">Con GaliFibra</p>
                    <p className="font-heading font-bold text-primary">1000 Mb/s</p>
                  </div>
                </div>
                <p className="text-xs font-body leading-relaxed" style={{ color: verdict().color }}>
                  {verdict().text}
                </p>
                <button
                  onClick={() => {
                    setOpen(false);
                    document.getElementById("configurator")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-full bg-primary text-primary-foreground font-heading font-bold rounded-lg py-3 text-sm cursor-pointer hover:bg-primary/90 transition-colors"
                >
                  Ver plans de GaliFibra →
                </button>
              </div>
            )}

            {state === "error" && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground font-body text-center">
                  Non se puido medir. Proba con GaliFibra e nota a diferenza en persoa.
                </p>
                <button
                  onClick={() => {
                    setOpen(false);
                    document.getElementById("configurator")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-full bg-primary text-primary-foreground font-heading font-bold rounded-lg py-3 text-sm cursor-pointer hover:bg-primary/90 transition-colors"
                >
                  Ver plans de GaliFibra →
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SpeedTestWidget;
