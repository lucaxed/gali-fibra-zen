import { useEffect, useRef, useState } from "react";

interface CounterData {
  icon: string;
  target: number;
  suffix?: string;
  label: string;
}

const counters: CounterData[] = [
  { icon: "😊", target: 14427, label: "clientes satisfeitos" },
  { icon: "🌐", target: 5472, suffix: "km", label: "de fibra despregada" },
  { icon: "👥", target: 70, label: "persoas no noso equipo" },
];

const formatNumber = (n: number) => {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const AnimatedCounter = ({ target, suffix, started }: { target: number; suffix?: string; started: boolean }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!started) return;
    let frame: number;
    const duration = 2500;
    const start = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
      else setCount(target);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target, started]);

  return (
    <span>
      {formatNumber(count)}
      {suffix && <span className="text-2xl md:text-3xl ml-1">{suffix}</span>}
    </span>
  );
};

const StatsCounters = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="py-16 md:py-24" style={{ backgroundColor: "#0d2b1e" }}>
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-8 md:gap-12">
          {counters.map((c, i) => (
            <div key={i} className="text-center">
              <div className="text-4xl mb-3">{c.icon}</div>
              <div className="text-4xl md:text-6xl font-heading font-extrabold text-white mb-2">
                <AnimatedCounter target={c.target} suffix={c.suffix} started={started} />
              </div>
              <p className="text-white/70 font-body text-sm md:text-base">{c.label}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-16 border-b border-white/10" />
    </section>
  );
};

export default StatsCounters;
