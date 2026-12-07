# RehabGuard

> **Your Recovery. Our Responsibility.**  
> *IEB Minor Project (2026–27) — Demonstration MVP*

RehabGuard is a hospital-anchored post-operative orthopedic recovery coordination platform designed to bridge the **30–90 day gap** between hospital discharge and independent home mobility.

---

## Demonstration Disclaimer

This application is a **demonstration MVP** built for academic and startup concept evaluation:
- Uses **fictional patient records** only.
- **No live clinical, hospital EMR, or WhatsApp Business API integrations** are connected.
- The 6:00 PM WhatsApp Digest, discharge QR enrollment, and clinical alerts operate as **simulated client-side workflows** persisted in `localStorage`.
- Use the **Reset Demo Data** button in the footer or portal sidebar at any time to restore the baseline cohort.

---

## Core Portals & Features

1. **Caregiver Portal (`/caregiver` & `/c/:token`)**
   - QR-based, zero-login daily check-in workflow.
   - Prescribed exercise checklist, walking minutes & mobility aid tracker, 0–10 pain slider, swelling grade, red-flag symptom checks, and caregiver notes.
   - Real-time validation and live sync across portals.
2. **Clinician Triage Console (`/clinician`)**
   - Deterministic **Red / Amber / Green (RAG)** cohort triage dashboard with filtering and search.
   - Clinical alert queue (`Acknowledge` / `Resolve`), patient record analytics (Recharts), physiotherapist follow-up tracking, and demo discharge QR generation.
3. **Family Recovery Portal (`/family` & `/f/:token`)**
   - Plain-English daily recovery report, 90-day milestone progress bar, and Recharts pain/walking/adherence charts.
   - Interactive **6:00 PM WhatsApp Digest Preview** supporting Live, Green, Amber, and Red day scenarios.

---

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Routing:** React Router v7
- **Styling:** Tailwind CSS
- **Charts:** Recharts
- **Icons:** Lucide React
- **QR Generation:** `qrcode.react`

---

## Pages & Route Map

| Route | Page |
| :--- | :--- |
| `/` | Home / Landing Page |
| `/about` | About Us |
| `/how-it-works` | How It Works & RAG Rules |
| `/caregiver`, `/c/:token` | Caregiver QR Portal (No Login) |
| `/clinician` | Clinician Triage Dashboard |
| `/family`, `/f/:token` | Family Recovery Dashboard & 6 PM Digest Preview |
| `/pricing` | Pricing (`₹4,000` 90-Day Bundle & `₹499–999/mo` Continuity) |
| `/partnerships` | Hospital Partnerships (B2B2C) |
| `/team` | Founding Team |
| `/contact` | Contact Us |
| `*` | Branded 404 Page |

---

## Installation & Running Locally

### Prerequisites
- Node.js `v18+` (tested on `v22.23.2`)
- npm `v9+`

### 1. Install Dependencies
```bash
cd rehabguard
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open the local URL shown in your terminal (default: `http://localhost:5173/`).

### 3. Typecheck & Production Build
```bash
npm run build
```

### 4. Preview Production Build
```bash
npm run preview
```
