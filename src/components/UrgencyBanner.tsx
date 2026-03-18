import { useState, useEffect } from "react";
import { X } from "lucide-react";
import LegalNote from "./LegalNote";

interface UrgencyBannerProps {
  onVisibilityChange: (visible: boolean) => void;
}

const UrgencyBanner = ({ onVisibilityChange }: UrgencyBannerProps) => {
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem("gf_banner_dismissed") === "true"; } catch { return false; }
  });
  const [expired, setExpired] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [tooltipVisible, setTooltipVisible] = useState(false);

  const target = new Date("2026-03-31T23:59:59").getTime();

  useEffect(() => {
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) { setExpired(true); return; }
      setTimeLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  const visible = !dismissed && !expired;

  useEffect(() => {
    onVisibilityChange(visible);
  }, [visible, onVisibilityChange]);

  if (!visible) return null;

  const dismiss = () => {
    setDismissed(true);
    try { localStorage.setItem("gf_banner_dismissed", "true"); } catch {}
  };

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[60] h-10 flex items-center justify-center gap-4 bg-primary text-primary-foreground"
      style={{ fontSize: "0.82rem", fontWeight: 600 }}
    >
      <span className="font-body relative">
        🔥 Oferta fundadora · Fibra 1000 Mb a só 15€/mes
        <sup
          className="cursor-pointer ml-0.5"
          onMouseEnter={() => setTooltipVisible(true)}
          onMouseLeave={() => setTooltipVisible(false)}
          onClick={() => setTooltipVisible((v) => !v)}
        >
          *
        </sup>
        {tooltipVisible && (
          <span
            className="absolute left-1/2 -translate-x-1/2 z-[70] font-normal not-italic"
            style={{
              top: "40px",
              background: "rgba(0,0,0,0.85)",
              borderRadius: "6px",
              padding: "8px 12px",
              fontSize: "0.72rem",
              maxWidth: "280px",
              color: "white",
              lineHeight: 1.4,
              whiteSpace: "normal",
              textAlign: "left",
            }}
          >
            *Prezo de 15€/mes condicionado á contratación doutros produtos Xanela, permanencia mínima de 15 meses e demais condicións comerciais aplicables.
          </span>
        )}
      </span>
      <span className="hidden sm:inline font-body">
        Remata en: {timeLeft.d}d {pad(timeLeft.h)}h {pad(timeLeft.m)}m {pad(timeLeft.s)}s
      </span>
      <button
        onClick={dismiss}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-transparent border-none text-primary-foreground/70 hover:text-primary-foreground cursor-pointer p-0 px-2"
        aria-label="Pechar banner"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default UrgencyBanner;
