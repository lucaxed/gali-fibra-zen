import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ScrollReveal from "./ScrollReveal";
import "leaflet/dist/leaflet.css";

interface MunicipioResult {
  id: string;
  text: string;
}

interface FincaResult {
  id: string;
  text: string;
  lat: number;
  lng: number;
}

const CORS_PROXY = "https://corsproxy.io/?url=";
const BASE_URL = "https://redeaberta.dowisp.com/d2/gis_fibra/fincagescal/coverage";

const CoverageChecker = () => {
  const [municipioQuery, setMunicipioQuery] = useState("");
  const [municipios, setMunicipios] = useState<MunicipioResult[]>([]);
  const [selectedMunicipio, setSelectedMunicipio] = useState<MunicipioResult | null>(null);
  const [addressQuery, setAddressQuery] = useState("");
  const [addresses, setAddresses] = useState<FincaResult[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<FincaResult | null>(null);
  const [loadingMunicipios, setLoadingMunicipios] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [noMunicipioResults, setNoMunicipioResults] = useState(false);
  const [showMunicipioDropdown, setShowMunicipioDropdown] = useState(false);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const municipioDebounceRef = useRef<ReturnType<typeof setTimeout>>();
  const addressDebounceRef = useRef<ReturnType<typeof setTimeout>>();

  const fetchMunicipios = useCallback(async (q: string) => {
    if (q.length < 2) { setMunicipios([]); setNoMunicipioResults(false); return; }
    setLoadingMunicipios(true);
    setNoMunicipioResults(false);
    try {
      const res = await fetch(`${CORS_PROXY}${encodeURIComponent(`${BASE_URL}/municipios_search/?q=${q}`)}`);
      const data: MunicipioResult[] = await res.json();
      setMunicipios(data);
      setNoMunicipioResults(data.length === 0);
      setShowMunicipioDropdown(true);
    } catch {
      setMunicipios([]);
      setNoMunicipioResults(true);
    } finally {
      setLoadingMunicipios(false);
    }
  }, []);

  const fetchAddresses = useCallback(async (municipioId: string, q: string) => {
    if (q.length < 2) { setAddresses([]); return; }
    setLoadingAddresses(true);
    try {
      const res = await fetch(`${CORS_PROXY}${encodeURIComponent(`${BASE_URL}/fincas_search/?municipio=${municipioId}&q=${q}`)}`);
      const data: FincaResult[] = await res.json();
      setAddresses(data);
      setShowAddressDropdown(true);
    } catch {
      setAddresses([]);
    } finally {
      setLoadingAddresses(false);
    }
  }, []);

  useEffect(() => {
    clearTimeout(municipioDebounceRef.current);
    if (!selectedMunicipio) {
      municipioDebounceRef.current = setTimeout(() => fetchMunicipios(municipioQuery), 300);
    }
    return () => clearTimeout(municipioDebounceRef.current);
  }, [municipioQuery, selectedMunicipio, fetchMunicipios]);

  useEffect(() => {
    clearTimeout(addressDebounceRef.current);
    if (selectedMunicipio && !selectedAddress) {
      addressDebounceRef.current = setTimeout(() => fetchAddresses(selectedMunicipio.id, addressQuery), 300);
    }
    return () => clearTimeout(addressDebounceRef.current);
  }, [addressQuery, selectedMunicipio, selectedAddress, fetchAddresses]);

  useEffect(() => {
    if (!selectedAddress || !mapContainerRef.current) return;
    const initMap = async () => {
      const L = await import("leaflet");

      // Fix default marker icon
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const greenIcon = new L.Icon({
        iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      });

      if (mapRef.current) {
        mapRef.current.setView([selectedAddress.lat, selectedAddress.lng], 15);
        if (markerRef.current) markerRef.current.remove();
        markerRef.current = L.marker([selectedAddress.lat, selectedAddress.lng], { icon: greenIcon })
          .addTo(mapRef.current)
          .bindPopup(`<strong>${selectedAddress.text}</strong><br/>✅ Cobertura dispoñible`)
          .openPopup();
      } else {
        mapRef.current = L.map(mapContainerRef.current!).setView([selectedAddress.lat, selectedAddress.lng], 15);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
        }).addTo(mapRef.current);
        markerRef.current = L.marker([selectedAddress.lat, selectedAddress.lng], { icon: greenIcon })
          .addTo(mapRef.current)
          .bindPopup(`<strong>${selectedAddress.text}</strong><br/>✅ Cobertura dispoñible`)
          .openPopup();
      }
    };
    initMap();
  }, [selectedAddress]);

  const handleSelectMunicipio = (m: MunicipioResult) => {
    setSelectedMunicipio(m);
    setMunicipioQuery(m.text);
    setShowMunicipioDropdown(false);
    setAddressQuery("");
    setSelectedAddress(null);
    setAddresses([]);
    if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; markerRef.current = null; }
  };

  const handleSelectAddress = (a: FincaResult) => {
    setSelectedAddress(a);
    setAddressQuery(a.text);
    setShowAddressDropdown(false);
  };

  const resetMunicipio = () => {
    setSelectedMunicipio(null);
    setMunicipioQuery("");
    setMunicipios([]);
    setAddressQuery("");
    setSelectedAddress(null);
    setAddresses([]);
    setNoMunicipioResults(false);
    if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; markerRef.current = null; }
  };

  const scrollToPlans = () => {
    document.getElementById("plans")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="cobertura" className="relative py-20 md:py-32 overflow-hidden" style={{ background: "#0d2b1e" }}>
      {/* Animated gradient mesh */}
      <div className="absolute inset-0 opacity-40">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl animate-pulse" style={{ background: "radial-gradient(circle, hsl(152 50% 56% / 0.4), transparent)" }} />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full blur-3xl animate-pulse" style={{ background: "radial-gradient(circle, hsl(200 55% 40% / 0.3), transparent)", animationDelay: "1s" }} />
      </div>

      <div className="container mx-auto px-6 max-w-[700px] relative z-10">
        <ScrollReveal>
          <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-center mb-3" style={{ color: "#f9fffe" }}>
            ¿Chega a fibra á túa casa?
          </h2>
          <p className="text-center mb-10 text-lg" style={{ color: "#5bc993" }}>
            Busca o teu municipio e a túa dirección
          </p>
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
                  onChange={(e) => { setMunicipioQuery(e.target.value); if (selectedMunicipio) resetMunicipio(); }}
                  className="w-full h-12 px-4 rounded-xl text-sm font-body outline-none transition-all duration-200"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(91,201,147,0.3)",
                    color: "#f9fffe",
                    backdropFilter: "blur(20px)",
                  }}
                  onFocus={() => municipios.length > 0 && setShowMunicipioDropdown(true)}
                  onBlur={() => setTimeout(() => setShowMunicipioDropdown(false), 200)}
                />
                {loadingMunicipios && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "#5bc993", borderTopColor: "transparent" }} />
                  </div>
                )}
                {selectedMunicipio && (
                  <button onClick={resetMunicipio} className="absolute right-3 top-1/2 -translate-y-1/2 text-lg" style={{ color: "#5bc993" }}>×</button>
                )}
              </div>
              <AnimatePresence>
                {showMunicipioDropdown && municipios.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                    className="absolute z-20 w-full mt-1 rounded-xl overflow-hidden shadow-2xl max-h-60 overflow-y-auto"
                    style={{ background: "rgba(13,43,30,0.95)", border: "1px solid rgba(91,201,147,0.3)", backdropFilter: "blur(20px)" }}
                  >
                    {municipios.map((m) => (
                      <button key={m.id} onClick={() => handleSelectMunicipio(m)}
                        className="w-full text-left px-4 py-3 text-sm font-body transition-colors hover:bg-white/10"
                        style={{ color: "#f9fffe" }}>
                        {m.text}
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
                      onChange={(e) => { setAddressQuery(e.target.value); if (selectedAddress) { setSelectedAddress(null); } }}
                      className="w-full h-12 px-4 rounded-xl text-sm font-body outline-none transition-all duration-200"
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(91,201,147,0.3)",
                        color: "#f9fffe",
                        backdropFilter: "blur(20px)",
                      }}
                      onFocus={() => addresses.length > 0 && setShowAddressDropdown(true)}
                      onBlur={() => setTimeout(() => setShowAddressDropdown(false), 200)}
                    />
                    {loadingAddresses && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "#5bc993", borderTopColor: "transparent" }} />
                      </div>
                    )}
                  </div>
                  <AnimatePresence>
                    {showAddressDropdown && addresses.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                        className="absolute z-20 w-full mt-1 rounded-xl overflow-hidden shadow-2xl max-h-60 overflow-y-auto"
                        style={{ background: "rgba(13,43,30,0.95)", border: "1px solid rgba(91,201,147,0.3)", backdropFilter: "blur(20px)" }}
                      >
                        {addresses.map((a) => (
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

            {/* No municipio results — satellite */}
            <AnimatePresence>
              {noMunicipioResults && !selectedMunicipio && municipioQuery.length >= 2 && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                  className="rounded-2xl p-6 text-center"
                  style={{ background: "rgba(217,161,32,0.15)", border: "1px solid rgba(217,161,32,0.4)" }}>
                  <p className="text-lg font-heading font-bold mb-2" style={{ color: "#f5c542" }}>📡 Zona en expansión</p>
                  <p className="text-sm font-body mb-4" style={{ color: "#f9fffe" }}>Ofrecémosche conexión por satélite mentres ampliamos cobertura</p>
                  <button onClick={scrollToPlans} className="px-6 py-2.5 rounded-xl text-sm font-heading font-bold transition-all hover:scale-105"
                    style={{ background: "#f5c542", color: "#0d2b1e" }}>
                    Ver plan satélite
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Success + Map */}
            <AnimatePresence>
              {selectedAddress && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="space-y-4">
                  <div className="rounded-2xl p-6 text-center"
                    style={{ background: "rgba(91,201,147,0.15)", border: "1px solid rgba(91,201,147,0.4)" }}>
                    <p className="text-xl font-heading font-bold mb-2" style={{ color: "#5bc993" }}>
                      ✅ ¡Cobertura dispoñible na túa dirección!
                    </p>
                    <p className="text-sm font-body mb-4" style={{ color: "#f9fffe" }}>{selectedAddress.text}</p>
                    <button onClick={scrollToPlans} className="px-8 py-3 rounded-xl text-sm font-heading font-bold bg-primary text-primary-foreground transition-all hover:scale-105">
                      Contratar agora
                    </button>
                  </div>

                  <div
                    ref={mapContainerRef}
                    className="rounded-[20px] overflow-hidden h-[240px] md:h-[320px]"
                    style={{ boxShadow: "0 0 40px rgba(91,201,147,0.2)" }}
                  />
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
    </section>
  );
};

export default CoverageChecker;
