export interface FibraPlan {
  id: string;
  speed: string;
  price: number;
  regularPrice: number;
  promo?: { price: number; duration: string };
  isFixedOnly?: boolean;
}

export interface TvPlan {
  id: string;
  name: string;
  channels: string;
  price: number;
}

export interface TvAddon {
  id: string;
  name: string;
  price: number;
}

export interface MobilePlan {
  id: string;
  data: string;
  minutes: string;
  price: number;
}

export interface FixoPlan {
  id: string;
  description: string;
  price: number;
}

export interface SatellitePlan {
  id: string;
  speed: string;
  price: number;
}

export const fibraPlans: FibraPlan[] = [
  { id: "fibra-100", speed: "100 Mb", price: 19.95, regularPrice: 29.95 },
  { id: "fibra-300", speed: "300 Mb", price: 22.95, regularPrice: 32.95 },
  { id: "fibra-600", speed: "600 Mb", price: 26.95, regularPrice: 36.95 },
  { id: "fibra-1000", speed: "1000 Mb", price: 29.95, regularPrice: 39.95, promo: { price: 15, duration: "12 meses" } },
  { id: "fibra-fixo", speed: "Solo Fixo con Fibra", price: 13.0, regularPrice: 13.0, isFixedOnly: true },
];

export const tvPlans: TvPlan[] = [
  { id: "tv-basico", name: "Básico", channels: "+90 canles", price: 4.5 },
  { id: "tv-diversion", name: "Diversión", channels: "+110 canles", price: 8.5 },
  { id: "tv-total", name: "Total", channels: "+125 canles", price: 14.9 },
];

export const tvAddons: TvAddon[] = [
  { id: "addon-music", name: "Musicais", price: 1.5 },
  { id: "addon-cocina", name: "Svod Cocina", price: 2.0 },
  { id: "addon-adultos", name: "Adultos", price: 15.0 },
];

export const DECODER_EXTRA_PRICE = 3.0;

export const mobilePlans: MobilePlan[] = [
  { id: "movil-10", data: "10 GB", minutes: "3000 min", price: 6.5 },
  { id: "movil-40", data: "40 GB", minutes: "6000 min", price: 8.95 },
  { id: "movil-200", data: "200 GB", minutes: "6000 min", price: 11.95 },
  { id: "movil-800", data: "800 GB", minutes: "6000 min", price: 15.95 },
];

export const fixoPlans: FixoPlan[] = [
  { id: "fixo-1", description: "2000 min fixos + 500 min móbiles", price: 5.0 },
];

export const satellitePlans: SatellitePlan[] = [
  { id: "sat-200", speed: "200 Mbps / 10 Mbps", price: 35.0 },
];

export const faqItems = [
  { q: "¿Hai permanencia?", a: "Sí, 12 meses nas tarifas de fibra. Queremos que quedes porque che encanta o servizo, pero entendemos que precisamos un compromiso inicial." },
  { q: "¿Cando me instalan?", a: "En menos de 48 horas laborables dende a confirmación do contrato. Somos rápidos porque sabemos que necesitas estar conectado." },
  { q: "¿Que documentación necesito?", a: "Só precisas o teu DNI/NIE e un comprobante bancario (IBAN ou certificado de titularidade). Nada máis." },
  { q: "¿O descodificador de TV é de pago?", a: "O primeiro descodificador é totalmente gratuíto. Os adicionais teñen un custo de 3€/mes por unidade." },
  { q: "¿Teño cobertura na miña zona?", a: "Contacta con nós e comprobámolo gratis. Temos cobertura en case toda Galicia a través da rede Xanela." },
  { q: "¿Podo combinar fibra + móbil + TV?", a: "Por suposto! E ademais aforras combinando servizos. Configura o teu paquete ideal co noso configurador." },
];

export const trustItems = [
  "⚡ Instalación en 48h",
  "📍 Distribuidores Oficiais Xanela",
  "🛡️ Prezos con IVE incluído",
  "🤝 Soporte local en Galicia",
  "✅ Sen letra pequena",
];

export const features = [
  { icon: "⚡", title: "Instalación en 48h", description: "Conectámoste en tempo récord. Sen esperas, sen excusas." },
  { icon: "📍", title: "Distribuidores Oficiais Xanela", description: "Garantía e confianza dun distribuidor autorizado en Galicia." },
  { icon: "🛡️", title: "Prezos transparentes con IVE", description: "O prezo que ves é o prezo que pagas. Sempre con IVE incluído." },
  { icon: "🤝", title: "Atención local en galego e castelán", description: "Falamos a túa lingua. Soporte humano, cercano e profesional." },
  { icon: "🔧", title: "Soporte técnico prioritario", description: "Calquera problema, resolvémolo rápido. Somos os teus veciños." },
  { icon: "📶", title: "Cobertura en toda Galicia", description: "Fibra de alta velocidade dispoñible en toda a comunidade." },
];
