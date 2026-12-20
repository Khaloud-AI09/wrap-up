# Wrap Up — Winter Survival Companion & Predictive Layering Dashboard

**Wrap Up** is a minimalist, light-mode winter glassmorphism web application calibrated for harsh winters (defaulting to Kashmir's *Chillai Kalan*). It combines zero-setup live telemetry from Open-Meteo, a 100% autonomous **Layer-O-Meter** recommendation engine, dynamic cold-survival alerts, an offline winter mini-game arcade, and a context-aware Gemini AI Winter Assistant.

---

## Features

- **Minimalist Light Winter Glassmorphism:** Creamy-white atmospheric sky (`#F7F5F0` → `#FFFFFF`), layered mountain & tall pine silhouettes (`rgba(15, 18, 22, 0.95)`), GPU-accelerated HTML5 Canvas snowfall, and frosted-glass bento cards.
- **Zero-Setup Live Weather + Offline Mode:** Powered by Open-Meteo Forecast & Geocoding APIs with presets for **Badgam**, **Srinagar**, **Gulmarg**, and **Pahalgam**, browser geolocation, city search, and automatic `localStorage` caching.
- **Autonomous Layer-O-Meter (Read-Only):** Computes Level 1–5 layering requirements, exact itemized gear, and meteorological triggers from live conditions + the next 6-hour forecast window.
- **Live Survival Alerts & 24h Curve:** Threshold-driven warnings (*Black Ice Warning*, *Pipe Freeze Risk*, *Cold-Snap Battery Warning*, *Golden Sun Window*) paired with a Recharts `Temperature` vs. `Feels Like` 24-hour area chart.
- **Offline Winter Arcade:** Play *Catch the Kangri* and *Noon Chai Memory Match* with persistent local high scores even when completely offline.
- **AI Winter Assistant (`@google/genai`):** Floating glassmorphic drawer that injects live weather, 6-hour forecast, alerts, and Layer-O-Meter output into Gemini for location-accurate winter guidance.

---

## Quick Start (3 Steps)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Add your Gemini API key:**
   Copy `.env.example` to `.env` and set `VITE_GEMINI_API_KEY`:
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Deploy straight to Vercel (zero extra configuration):**
   Add `VITE_GEMINI_API_KEY` in your Vercel Project Environment Variables (or via CLI), then run:
   ```bash
   vercel --prod
   ```

For local development, run `npm run dev`. To create a production bundle locally, run `npm run build`.
