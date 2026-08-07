# GaliFibra Connect

Build a premium, fully interactive fiber optics contracting web app for GaliFibra, official distributor of Xanela ("a túa fibra") in Galicia, Spain. The app must feel like a luxury SaaS product — not a typical telecom website. Think Linear.app meets a telco.

BRAND & VISUAL IDENTITY

Name: GaliFibra — Official Xanela Distributor

Colors: Deep forest green #1a6b4a, mint green #5bc993, light sky blue #d0eeff, steel blue #2a7fa5, off-white #f9fffe

Typography: Syne (headings, bold 800) + DM Sans (body). Import from Google Fonts.

Aesthetic: Ultra-premium, minimal luxury. Smooth micro-animations on every interaction. Glassmorphism cards. Gradient mesh backgrounds. No generic AI design — think editorial, architectural, intentional.

Every section must have scroll-triggered fade-in animations (use Framer Motion or CSS transitions)

Custom animated cursor dot that follows mouse

Add a subtle animated gradient mesh in the hero background

APP STRUCTURE — MULTI-STEP INTERACTIVE FLOW

The core of the app is a guided contracting wizard — the client configures their plan step by step and submits all required documentation in one seamless flow. This is the main differentiator.

PAGE SECTIONS (in order):

1. HERO

Full-screen hero with animated gradient mesh (greens + blues)

Headline: "A mellor fibra de Galicia, dende o primeiro día"

Subheadline: "Distribuidores Oficiais Xanela · Instalación en 48h · Sen sorpresas"

Floating promo badge: animated pulse — "🔥 Fibra 1000 Mb por só 15€/mes durante 12 meses"

Two CTAs: "Configura o teu plan" (primary) + "Ver tarifas" (scroll anchor)

Animated speed counter that counts up to 1000 Mbps

Xanela official distributor badge/seal

2. TRUST BAR

Horizontal scrolling strip: "⚡ Instalación en 48h" · "📍 Distribuidores Oficiais Xanela" · "🛡️ Prezos con IVE incluído" · "🤝 Soporte local en Galicia" · "✅ Sen letra pequena"

3. PLAN CONFIGURATOR (Interactive — this is the hero feature)

A beautiful step-by-step plan builder, NOT a simple table. The user builds their bundle:

Step 1 — Fibra Show cards for each option with animated selection state:

100 Mb → 19,95€/mes (despois 29,95€)

300 Mb → 22,95€/mes (despois 32,95€)

600 Mb → 26,95€/mes (despois 36,95€)

1000 Mb → 29,95€/mes (despois 39,95€) · Badge "🔥 Promo 15€ durante 12 meses"

Solo Fixo con Fibra → 13,00€/mes

Step 2 — TV (optional, toggle)

Básico: +80 canles · 4,50€/mes

Diversión: +110 canles · 8,50€/mes

Total: +125 canles · 14,90€/mes

Canles adicionais: Musicais +1,50€ / Svod Cocina +2,00€ / Adultos +15,00€

First decoder free, additional ones at 3€/unit

Step 3 — Móbil (optional, add multiple lines) Coverage: Movistar network. User can add 1–4 lines:

Ilimitada + 10 GB (3000 min) → 6,50€/mes

Ilimitada + 40 GB (6000 min) → 8,95€/mes

Ilimitada + 200 GB (6000 min) → 11,95€/mes

Ilimitada + 800 GB (6000 min) → 15,95€/mes

Step 4 — Fixo (optional)

2000 min fixos + 500 min móbiles → 5,00€/mes

Step 5 — Satélite (only show if user toggles "non teño cobertura de fibra")

200 Mbps / 10 Mbps → 35,00€/mes

Live Summary Sidebar (sticky, always visible on desktop)

Shows selected products in real time

Animated price total that updates instantly

"Aforro mensual" badge showing discount vs standard price

"Contratar este paquete" CTA button

4. CONTRACTING WIZARD (modal or full page, triggered from configurator)

Multi-step form with progress bar at top. Premium styling — large inputs, smooth transitions between steps.

Step 1 — Datos persoais

Nome completo

Data de nacemento

DNI / NIE number

Teléfono de contacto

Email

Enderezo de instalación (rúa, número, piso, concello, CP)

Step 2 — Documentación (file upload) Beautiful drag-and-drop upload zones:

📄 "Sube a foto do teu DNI / NIE (anverso e reverso)" — accepts JPG, PNG, PDF

🏦 "Comprobante de titularidade bancaria ou IBAN" — accepts JPG, PNG, PDF

Show file preview thumbnails after upload

Animated upload progress bars

File validation (type + max size 10MB)

Step 3 — Datos bancarios

IBAN (with live format validation and flag icon)

Titular da conta

Checkbox: "Autorizo a GaliFibra a domiciliar os pagamentos mensais segundo SEPA"

Step 4 — Resumo e confirmación

Full order summary: selected plan + add-ons + price breakdown

Monthly cost highlighted

Legal checkboxes (privacy policy, terms, SEPA mandate)

Big "Enviar solicitude de contratación" button

On submit: animated success screen with confetti and estimated installation date

5. WHY GALIFIBRA SECTION

6 feature cards with icon + title + description:

⚡ Instalación en 48h

📍 Distribuidores Oficiais Xanela

🛡️ Prezos transparentes con IVE

🤝 Atención local en galego e castelán

🔧 Soporte técnico prioritario

📶 Cobertura en toda Galicia

6. FAQ ACCORDION Smooth animated accordion with common questions:

¿Hai permanencia? → Sí, 12 meses en tarifas de fibra

¿Cando me instalan? → En menos de 48h laborables

¿Que documentación necesito? → DNI/NIE + comprobante bancario

¿O descodificador de TV é de pago? → O primeiro é gratuíto

¿Teño cobertura na miña zona? → Contacta e comprobámolo gratis

¿Podo combinar fibra + móbil + TV? → Sí, e aforras combinando

7. CONTACT SECTION

WhatsApp floating button (bottom right, always visible, animated pulse)

Contact form: Nome + Teléfono + Concello + Produto de interese + Mensaxe

Working hours displayed elegantly

"Chamámoste en menos de 2 horas" promise badge

8. FOOTER

GaliFibra logo + tagline "Distribuidores Oficiais Xanela en Galicia"

Legal links

Xanela partnership mention

"Todos os prezos inclúen IVE. Permanencia de 12 meses nas tarifas de fibra."

TECHNICAL REQUIREMENTS

React + TypeScript + Tailwind CSS

Framer Motion for all animations

React Hook Form + Zod for validation

All prices and plan data stored in a clean constants/plans.ts file so they can be edited easily

File uploads handled client-side with preview (no backend required for MVP — just store in state and show success)

Fully responsive: mobile-first, beautiful on all screen sizes

Mobile: wizard becomes full-screen bottom sheet

Smooth scroll between sections

No broken states — every interaction must have loading, success, and error states

Add a "Comprobando cobertura..." animated loader when user enters their postal code (simulated)

TONE & COPY

Mix of Galician and Spanish (bilingual, natural — not forced)

Premium but warm — "somos veciños teus"

Avoid corporate telecom language. Be human, clear, local.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://gali-fibra-zen.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/35c1659b-d084-40fc-addd-2f11aa35e77f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
