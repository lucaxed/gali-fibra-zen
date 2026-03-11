import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ScrollReveal from "./ScrollReveal";
import { COVERAGE_DATA } from "@/data/coverageData";
import "leaflet/dist/leaflet.css";

interface Address {
  id: string;
  text: string;
  lat: number;
  lng: number;
}

interface MunicipioCenter {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

// Convex hull (Graham scan) to create municipality polygons
function convexHull(points: [number, number][]): [number, number][] {
  if (points.length < 3) return points;
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: [number, number][] = [];
  for (const p of sorted.reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

// Expand polygon slightly outward from centroid for better visual coverage
function expandPolygon(points: [number, number][], factor: number): [number, number][] {
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  return points.map(([x, y]) => [
    cx + (x - cx) * factor,
    cy + (y - cy) * factor,
  ]);
}

const CoverageChecker = () => {
  const [municipioQuery, setMunicipioQuery] = useState("");
  const [selectedMunicipio, setSelectedMunicipio] = useState<{ id: string; name: string } | null>(null);
  const [addressQuery, setAddressQuery] = useState("");
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [showMunicipioDropdown, setShowMunicipioDropdown] = useState(false);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [showNoCoverage, setShowNoCoverage] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadSent, setLeadSent] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const municipioMarkersRef = useRef<any[]>([]);
  const leafletRef = useRef<any>(null);

  // Precompute municipio centers
  const municipioCenters = useMemo<MunicipioCenter[]>(() => {
    return COVERAGE_DATA.municipios.map((m) => {
      const addrs = (COVERAGE_DATA.addresses as Record<string, Address[]>)[m.id] || [];
      if (addrs.length === 0) return { id: m.id, name: m.name, lat: 42.88, lng: -8.54 };
      const avgLat = addrs.reduce((s, a) => s + a.lat, 0) / addrs.length;
      const avgLng = addrs.reduce((s, a) => s + a.lng, 0) / addrs.length;
      return { id: m.id, name: m.name, lat: avgLat, lng: avgLng };
    });
  }, []);

  // Filtered municipios
  const filteredMunicipios = useMemo(() => {
    if (municipioQuery.length < 1) return [];
    const q = municipioQuery.toLowerCase();
    return COVERAGE_DATA.municipios.filter((m) => m.name.toLowerCase().includes(q));
  }, [municipioQuery]);

  // Filtered addresses
  const filteredAddresses = useMemo(() => {
    if (!selectedMunicipio || addressQuery.length < 1) return [];
    const addrs = (COVERAGE_DATA.addresses as Record<string, Address[]>)[selectedMunicipio.id] || [];
    const q = addressQuery.toLowerCase();
    return addrs.filter((a) => a.text.toLowerCase().includes(q));
  }, [selectedMunicipio, addressQuery]);

  // Init map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    let cancelled = false;

    const initMap = async () => {
      const L = await import("leaflet");
      if (cancelled) return;
      leafletRef.current = L;

      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (mapRef.current) return;

      const map = L.map(mapContainerRef.current!, { scrollWheelZoom: false }).setView([42.88, -8.54], 8);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      }).addTo(map);
      mapRef.current = map;

      // Fix tile rendering when container was hidden/zero-size at init
      setTimeout(() => map.invalidateSize(), 300);
      setTimeout(() => map.invalidateSize(), 1000);

      // Draw coverage polygons for each municipio
      COVERAGE_DATA.municipios.forEach((m) => {
        const addrs = (COVERAGE_DATA.addresses as Record<string, Address[]>)[m.id] || [];
        if (addrs.length === 0) return;

        const points: [number, number][] = addrs.map((a) => [a.lat, a.lng]);
        const center = municipioCenters.find((mc) => mc.id === m.id);

        if (points.length < 3) {
          // Too few points for polygon — draw a circle
          const c = center || { lat: points[0][0], lng: points[0][1] };
          const circle = L.circle([c.lat, c.lng], {
            radius: 1500,
            color: "#5bc993",
            fillColor: "#5bc993",
            fillOpacity: 0.35,
            weight: 1.5,
            opacity: 0.6,
          }).addTo(map).bindTooltip(m.name, { direction: "top", sticky: true });
          municipioMarkersRef.current.push(circle);
        } else {
          const hull = convexHull(points);
          const expanded = expandPolygon(hull, 1.3);
          const polygon = L.polygon(expanded as [number, number][], {
            color: "#1a6b4a",
            fillColor: "#5bc993",
            fillOpacity: 0.35,
            weight: 1.5,
            opacity: 0.7,
          }).addTo(map).bindTooltip(m.name, { direction: "top", sticky: true });
          municipioMarkersRef.current.push(polygon);
        }
      });
    };

    initMap();
    return () => { cancelled = true; };
  }, [municipioCenters]);

  const handleSelectMunicipio = useCallback((m: { id: string; name: string }) => {
    setSelectedMunicipio(m);
    setMunicipioQuery(m.name);
    setShowMunicipioDropdown(false);
    setAddressQuery("");
    setSelectedAddress(null);
    setShowNoCoverage(false);
    setShowConfetti(false);

    const center = municipioCenters.find((mc) => mc.id === m.id);
    if (center && mapRef.current) {
      mapRef.current.flyTo([center.lat, center.lng], 12, { duration: 1.2 });
    }

    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
  }, [municipioCenters]);

  const handleSelectAddress = useCallback((a: Address) => {
    setSelectedAddress(a);
    setAddressQuery(a.text);
    setShowAddressDropdown(false);

    const L = leafletRef.current;
    if (!L || !mapRef.current) return;

    mapRef.current.flyTo([a.lat, a.lng], 16, { duration: 1.2 });

    if (markerRef.current) markerRef.current.remove();

    const greenIcon = new L.Icon({
      iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41],
    });

    markerRef.current = L.marker([a.lat, a.lng], { icon: greenIcon })
      .addTo(mapRef.current)
      .bindPopup(`<strong>${a.text}</strong><br/>✅ Cobertura dispoñible aquí`)
      .openPopup();

    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  }, []);

  const resetMunicipio = () => {
    setSelectedMunicipio(null);
    setMunicipioQuery("");
    setAddressQuery("");
    setSelectedAddress(null);
    setShowNoCoverage(false);
    setShowConfetti(false);
    if (markerRef.current) { markerRef.current.remove(); markerRef.current = null; }
    if (mapRef.current) mapRef.current.flyTo([42.88, -8.54], 8, { duration: 1.2 });
  };

  const handleMunicipioBlur = () => {
    setTimeout(() => {
      setShowMunicipioDropdown(false);
      if (!selectedMunicipio && municipioQuery.length >= 2) {
        const q = municipioQuery.toLowerCase();
        const found = COVERAGE_DATA.municipios.some((m) => m.name.toLowerCase().includes(q));
        if (!found) setShowNoCoverage(true);
      }
    }, 200);
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = `mailto:info@galifibra.es?subject=Solicitude cobertura - ${leadName}&body=Nome: ${leadName}%0ATeléfono: ${leadPhone}%0AMunicipio buscado: ${municipioQuery}`;
    setLeadSent(true);
  };

  const scrollToPlans = () => {
    document.getElementById("plans")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="cobertura" className="relative py-20 md:py-32 overflow-hidden" style={{ background: "#0d2b1e" }}>
      {/* Gradient mesh */}
      <div className="absolute inset-0 opacity-40 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl animate-pulse" style={{ background: "radial-gradient(circle, hsl(152 50% 56% / 0.4), transparent)" }} />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full blur-3xl animate-pulse" style={{ background: "radial-gradient(circle, hsl(200 55% 40% / 0.3), transparent)", animationDelay: "1s" }} />
      </div>

      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && (
          <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
            {Array.from({ length: 40 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: -20, x: Math.random() * (typeof window !== "undefined" ? window.innerWidth : 1000), opacity: 1, rotate: 0 }}
                animate={{ y: (typeof window !== "undefined" ? window.innerHeight : 800) + 50, rotate: Math.random() * 720 - 360, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2 + Math.random() * 2, ease: "easeIn", delay: Math.random() * 0.5 }}
                className="absolute w-3 h-3 rounded-sm"
                style={{ background: ["#5bc993", "#2a7fa5", "#f5c542", "#d0eeff", "#1a6b4a"][i % 5] }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <div className="container mx-auto px-6 max-w-[800px] relative z-10">
        <ScrollReveal>
          <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-center mb-3" style={{ color: "#f9fffe" }}>
            ¿Chega a fibra á túa casa?
          </h2>
          <p className="text-center mb-10 text-lg" style={{ color: "#5bc993" }}>
            Comproba a cobertura na túa zona en segundos
          </p>
        </ScrollReveal>

        {/* MAP */}
        <ScrollReveal>
          <div className="order-last md:order-none mb-4 md:mb-8">
            <div
              ref={mapContainerRef}
              className="rounded-[20px] overflow-hidden h-[260px] md:h-[380px]"
              style={{ boxShadow: "0 0 40px rgba(91,201,147,0.2)" }}
            />
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <div className="space-y-4">
            {/* Municipio input */}
            <div className="relative">
              <label className="block text-sm font-body mb-1.5 font-medium" style={{ color: "#5bc993" }}>Municipio</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Escribe o teu municipio..."
                  value={municipioQuery}
                  onChange={(e) => {
                    setMunicipioQuery(e.target.value);
                    setShowMunicipioDropdown(true);
                    setShowNoCoverage(false);
                    if (selectedMunicipio) resetMunicipio();
                  }}
                  className="w-full h-12 px-4 rounded-xl text-sm font-body outline-none transition-all duration-200"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(91,201,147,0.3)",
                    color: "#f9fffe",
                    backdropFilter: "blur(20px)",
                  }}
                  onFocus={() => filteredMunicipios.length > 0 && setShowMunicipioDropdown(true)}
                  onBlur={handleMunicipioBlur}
                />
                {selectedMunicipio && (
                  <button onClick={resetMunicipio} className="absolute right-3 top-1/2 -translate-y-1/2 text-lg" style={{ color: "#5bc993" }}>×</button>
                )}
              </div>
              <AnimatePresence>
                {showMunicipioDropdown && filteredMunicipios.length > 0 && !selectedMunicipio && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                    className="absolute z-20 w-full mt-1 rounded-xl overflow-hidden shadow-2xl max-h-60 overflow-y-auto"
                    style={{ background: "rgba(13,43,30,0.95)", border: "1px solid rgba(91,201,147,0.3)", backdropFilter: "blur(20px)" }}
                  >
                    {filteredMunicipios.map((m) => (
                      <button key={m.id} onClick={() => handleSelectMunicipio(m)}
                        className="w-full text-left px-4 py-3 text-sm font-body transition-colors hover:bg-white/10"
                        style={{ color: "#f9fffe" }}>
                        {m.name}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Address input */}
            <AnimatePresence>
              {selectedMunicipio && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="relative">
                  <label className="block text-sm font-body mb-1.5 font-medium" style={{ color: "#5bc993" }}>Dirección</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Escribe a túa dirección..."
                      value={addressQuery}
                      onChange={(e) => {
                        setAddressQuery(e.target.value);
                        setShowAddressDropdown(true);
                        if (selectedAddress) setSelectedAddress(null);
                      }}
                      className="w-full h-12 px-4 rounded-xl text-sm font-body outline-none transition-all duration-200"
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(91,201,147,0.3)",
                        color: "#f9fffe",
                        backdropFilter: "blur(20px)",
                      }}
                      onFocus={() => filteredAddresses.length > 0 && setShowAddressDropdown(true)}
                      onBlur={() => setTimeout(() => setShowAddressDropdown(false), 200)}
                    />
                  </div>
                  <AnimatePresence>
                    {showAddressDropdown && filteredAddresses.length > 0 && !selectedAddress && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                        className="absolute z-20 w-full mt-1 rounded-xl overflow-hidden shadow-2xl max-h-60 overflow-y-auto"
                        style={{ background: "rgba(13,43,30,0.95)", border: "1px solid rgba(91,201,147,0.3)", backdropFilter: "blur(20px)" }}
                      >
                        {filteredAddresses.map((a) => (
                          <button key={a.id} onClick={() => handleSelectAddress(a)}
                            className="w-full text-left px-4 py-3 text-sm font-body transition-colors hover:bg-white/10"
                            style={{ color: "#f9fffe" }}>
                            {a.text}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>


            {/* RESULT A — Coverage available */}
            <AnimatePresence>
              {selectedAddress && (
                <motion.div
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 30, scale: 0.95 }}
                  transition={{ type: "spring", bounce: 0.4, duration: 0.8 }}
                  className="rounded-2xl p-6 md:p-8 text-center"
                  style={{ background: "rgba(91,201,147,0.15)", border: "1px solid rgba(91,201,147,0.4)" }}
                >
                  <motion.svg width="64" height="64" viewBox="0 0 64 64" className="mx-auto mb-4" initial="hidden" animate="visible">
                    <motion.circle cx="32" cy="32" r="28" fill="none" stroke="#5bc993" strokeWidth="3"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
                    <motion.path d="M20 33 L28 41 L44 25" fill="none" stroke="#5bc993" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.5 }} />
                  </motion.svg>
                  <p className="text-xl md:text-2xl font-heading font-bold mb-2" style={{ color: "#5bc993" }}>
                    ¡Perfecto! Hai cobertura na túa dirección
                  </p>
                  <p className="text-sm font-body mb-2" style={{ color: "#f9fffe" }}>{selectedAddress.text}</p>
                  <p className="text-sm font-body mb-6" style={{ color: "rgba(249,255,254,0.7)" }}>
                    Podes contratar hoxe e ter instalación en menos de 48 horas
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button onClick={scrollToPlans} className="px-8 py-3 rounded-xl text-sm font-heading font-bold bg-primary text-primary-foreground transition-all hover:scale-105">
                      Ver plans de fibra →
                    </button>
                    <a href="tel:612215904" className="px-8 py-3 rounded-xl text-sm font-heading font-bold transition-all hover:scale-105"
                      style={{ border: "1px solid rgba(91,201,147,0.5)", color: "#5bc993" }}>
                      Chamar agora: 612 215 904
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* RESULT B — No coverage */}
            <AnimatePresence>
              {showNoCoverage && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                  className="rounded-2xl p-6 md:p-8"
                  style={{ background: "rgba(217,161,32,0.12)", border: "1px solid rgba(217,161,32,0.4)" }}
                >
                  <div className="text-center mb-6">
                    <motion.span className="text-4xl inline-block"
                      animate={{ rotate: [0, -10, 10, -10, 0] }}
                      transition={{ duration: 0.6, repeat: 2, repeatDelay: 1 }}>
                      📡
                    </motion.span>
                    <p className="text-lg md:text-xl font-heading font-bold mt-3 mb-2" style={{ color: "#f5c542" }}>
                      Aínda non chegamos á túa zona… pero case!
                    </p>
                    <p className="text-sm font-body" style={{ color: "rgba(249,255,254,0.8)" }}>
                      Estamos en plena expansión por toda Galicia. Moitas veces podemos solucionar a cobertura con alternativas técnicas — déixanos o teu número e chamámoste agora mesmo.
                    </p>
                  </div>

                  {!leadSent ? (
                    <form onSubmit={handleLeadSubmit} className="space-y-3 max-w-sm mx-auto">
                      <input type="text" required placeholder="O teu nome" value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        className="w-full h-12 px-4 rounded-xl text-sm font-body outline-none"
                        style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(217,161,32,0.3)", color: "#f9fffe", backdropFilter: "blur(20px)" }} />
                      <input type="tel" required placeholder="O teu teléfono" value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        className="w-full h-12 px-4 rounded-xl text-sm font-body outline-none"
                        style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(217,161,32,0.3)", color: "#f9fffe", backdropFilter: "blur(20px)" }} />
                      <button type="submit" className="w-full h-12 rounded-xl text-sm font-heading font-bold transition-all hover:scale-105"
                        style={{ background: "linear-gradient(135deg, #f5c542, #5bc993)", color: "#0d2b1e" }}>
                        Que me chamen agora 📞
                      </button>
                    </form>
                  ) : (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
                      <p className="text-lg font-heading font-bold" style={{ color: "#5bc993" }}>✅ Recibido. Chamámoste en menos de 10 minutos.</p>
                    </motion.div>
                  )}

                  <p className="text-xs font-body text-center mt-4" style={{ color: "rgba(249,255,254,0.5)" }}>
                    Tamén podes escribirnos a info@galifibra.es ou chamar ao 612 215 904
                  </p>

                  <div className="mt-6 rounded-xl p-4 text-center" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(91,201,147,0.2)" }}>
                    <p className="text-sm font-body mb-1" style={{ color: "rgba(249,255,254,0.7)" }}>Ou mira a nosa solución por satélite:</p>
                    <p className="text-lg font-heading font-bold" style={{ color: "#5bc993" }}>200 Mbps por 35€/mes</p>
                    <button onClick={scrollToPlans} className="mt-2 px-6 py-2 rounded-xl text-xs font-heading font-bold transition-all hover:scale-105"
                      style={{ border: "1px solid rgba(91,201,147,0.4)", color: "#5bc993" }}>
                      Ver plan satélite
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </ScrollReveal>

        {/* Trust badges */}
        <ScrollReveal>
          <div className="flex flex-wrap justify-center gap-4 mt-10">
            {["📍 30 concellos galegos", "⚡ Instalación en 48h", "🆓 Sen compromiso"].map((badge) => (
              <div key={badge} className="px-4 py-2 rounded-full text-xs font-body font-medium"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(91,201,147,0.2)", color: "#5bc993" }}>
                {badge}
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>

      <style>{`
        .coverage-pulse-marker { background: none; border: none; }
        .pulse-dot {
          width: 10px; height: 10px; background: #5bc993; border-radius: 50%;
          position: absolute; top: 3px; left: 3px; z-index: 2;
        }
        .pulse-ring {
          width: 24px; height: 24px; border: 2px solid #5bc993; border-radius: 50%;
          position: absolute; top: -4px; left: -4px;
          animation: pulse-ring 2s ease-out infinite; opacity: 0;
        }
        @keyframes pulse-ring {
          0% { transform: scale(0.5); opacity: 0.8; }
          100% { transform: scale(2); opacity: 0; }
        }
      `}</style>
    </section>
  );
};

export default CoverageChecker;
