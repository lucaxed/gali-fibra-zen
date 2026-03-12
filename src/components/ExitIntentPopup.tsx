import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const ExitIntentPopup = () => {
  const [visible, setVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [phone, setPhone] = useState("");
  const [concello, setConcello] = useState("");
  const [shake, setShake] = useState(false);
  const readyRef = useRef(false);
  const shownRef = useRef(false);

  useEffect(() => {
    if (typeof sessionStorage !== "undefined" && sessionStorage.getItem("gf_exit_shown") === "true") {
      shownRef.current = true;
    }

    const readyTimer = setTimeout(() => { readyRef.current = true; }, 8000);

    // Desktop: mouseleave
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY < 10 && readyRef.current && !shownRef.current) {
        shownRef.current = true;
        sessionStorage.setItem("gf_exit_shown", "true");
        setTimeout(() => setVisible(true), 500);
      }
    };
    document.addEventListener("mouseleave", handleMouseLeave);

    // Mobile: 45s inactivity
    let mobileTimer: ReturnType<typeof setTimeout>;
    const isMobile = window.innerWidth < 768;
    const resetMobile = () => {
      clearTimeout(mobileTimer);
      if (!shownRef.current && isMobile) {
        mobileTimer = setTimeout(() => {
          if (!shownRef.current) {
            shownRef.current = true;
            sessionStorage.setItem("gf_exit_shown", "true");
            setVisible(true);
          }
        }, 45000);
      }
    };
    if (isMobile) {
      resetMobile();
      window.addEventListener("scroll", resetMobile, { passive: true });
      window.addEventListener("touchstart", resetMobile, { passive: true });
    }

    return () => {
      clearTimeout(readyTimer);
      clearTimeout(mobileTimer);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("scroll", resetMobile);
      window.removeEventListener("touchstart", resetMobile);
    };
  }, []);

  const handleSubmit = () => {
    if (phone.replace(/\D/g, "").length < 9) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    console.log("Exit intent lead:", { phone, concello });
    setSubmitted(true);
  };

  const callbackHour = new Date(Date.now() + 2 * 3600000).getHours();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[9998] flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
          onClick={() => setVisible(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="relative bg-background rounded-[20px] p-8 md:p-12 max-w-[500px] w-[90vw] shadow-[0_30px_80px_rgba(0,0,0,0.3)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setVisible(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-muted flex items-center justify-center cursor-pointer border-none hover:bg-border transition-colors"
              aria-label="Pechar"
            >
              <X className="w-4 h-4 text-foreground" />
            </button>

            {!submitted ? (
              <>
                <span className="inline-block bg-primary/10 border border-primary/30 text-primary text-xs font-semibold tracking-wider px-3 py-1 rounded-full font-body">
                  ESPERA UN MOMENTO
                </span>
                <h3 className="font-heading font-extrabold text-foreground text-[1.8rem] leading-[1.15] mt-4">
                  Antes de marcharte,
                  <br />
                  temos algo para ti.
                </h3>
                <p className="font-body text-muted-foreground text-[0.95rem] leading-relaxed mt-3">
                  Déixanos o teu número e chamámoste en menos de 2 horas. Sen compromiso. Sen letras pequenas.
                </p>
                <div className="mt-6 space-y-2">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="O teu número de teléfono"
                    className={`w-full border-2 border-border rounded-[10px] px-4 py-[14px] text-base font-body bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors ${
                      shake ? "animate-[shake_0.3s_ease-in-out]" : ""
                    }`}
                  />
                  <input
                    type="text"
                    value={concello}
                    onChange={(e) => setConcello(e.target.value)}
                    placeholder="O teu concello (opcional)"
                    className="w-full border-2 border-border rounded-[10px] px-4 py-[14px] text-base font-body bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
                  />
                  <button
                    onClick={handleSubmit}
                    className="w-full mt-1 bg-primary text-primary-foreground font-heading font-bold rounded-[10px] py-4 text-base cursor-pointer hover:bg-primary/90 transition-colors"
                  >
                    📞 Que me chamen agora
                  </button>
                  <p className="text-center text-xs text-muted-foreground font-body mt-1">
                    🔒 Os teus datos son privados. Non compartimos con terceiros.
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <div className="text-5xl mb-4">✓</div>
                <p className="font-heading font-bold text-primary text-xl">
                  Recibido! Chamámoste antes das {callbackHour}h.
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ExitIntentPopup;
