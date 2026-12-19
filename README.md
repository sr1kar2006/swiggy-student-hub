<div align="center">

# Swiggy Student Hub — Food for Thought 2.0

**An interactive, end-to-end mobile web prototype re-imagining Swiggy for gated Indian university campuses (BITS Pilani pilot).**

[![Live Prototype](https://img.shields.io/badge/Live_Demo-GitHub_Pages-FC8019?style=for-the-badge&logo=githubpages&logoColor=white)](https://sr1kar2006.github.io/swiggy-student-hub/)
[![React](https://img.shields.io/badge/React-18.3-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11.18-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)

<br/>

<a href="https://sr1kar2006.github.io/swiggy-student-hub/">
  <img src="docs/screenshots/01-desktop-tour-start.png" alt="Swiggy Student Hub desktop interactive demo with guided walkthrough" width="880" />
</a>

*Desktop view pairs a centered interactive phone frame with a one-click **Guided Walkthrough** (`Play walkthrough`) on the left.*

</div>

---

## Why This Exists: The Campus Problem Statement

Standard urban food-delivery economics break down inside residential Indian university campuses:

| Challenge on Campus | What Fails Today | Student Hub Solution |
| :--- | :--- | :--- |
| **Single-gate restriction** | Riders wait at the **Main Gate**; students walk 5–8 mins anyway, yet every individual student pays full solo delivery fees (**₹55**). | **Swiggy Batch** pools independent hostel orders across Food & Instamart onto a single rider run, stepping fees down from **₹55 → ₹25 → ₹19 → ₹12 → ₹9** with automatic **Batch Credits** refunds. |
| **Small, price-sensitive tickets** | ₹120–₹180 late-night orders fail minimum cart checks or carry high per-order delivery overhead. | **Tag-Along** matches another checking-out student at the same restaurant within a **3-minute window** to clear delivery minimums together immediately. |
| **Predictable class schedules** | Lectures create sharp 12 PM / 5 PM demand spikes while hostels hunger again at midnight. | **Swiggy Ahead** reads your recurring **Semester Timetable**, auto-detects free **Lunch, Snacks, Dinner & Midnight Cravings** windows, and locks weekly meals at **12% off + ₹0 delivery**. |
| **Price & closing-hour waste** | Hostel essentials cost full MRP while nearby cafés and bakeries discard unsold food at closing time. | **Below Retail** unifies **Bulk Unlocks** (hostel pools on Instamart), **Flash Surplus** markdowns, and **Closing Bags** (**flat 50% off** in the final hour). |
| **Crowded dorms vs. empty cafés** | Nearby cafés sit under-occupied between **3 PM and 7 PM** while students hunt for Wi-Fi and plug points. | **Swiggy Spaces** converts off-peak café seats into bookable study desks where **100% of the booking fee becomes redeemable café credit**. |

---

## Architecture & User Flows

### 1. Native Opt-In Flow (Zero Clutter for Non-Students)

Students never see campus features forced onto regular Swiggy users. Instead, verification lives cleanly inside **Account → Student Rewards** and unlocks the **5th vertical tab (`Student`)**:

```mermaid
flowchart LR
    A["Regular Swiggy App<br/>(Food · Instamart · Dineout · Scenes)"] --> B["Account → Student Rewards<br/>(Opt-In Entry)"]
    B --> C["College Email Verification<br/>(@pilani.bits-pilani.ac.in)"]
    C --> D["Unlocks 5th Tab: Student<br/>(Spotlight Reveal)"]
    D --> E["Campus Geofence Check<br/>(Main Gate Delivery Map)"]
    E --> F["Student Hub"]
    F --> G["Batch<br/>Pool & Save"]
    F --> H["Ahead<br/>Semester Planner"]
    F --> I["Below Retail<br/>Bulk · Flash · Bags"]
    F --> J["Spaces<br/>3–7 PM Café Desks"]
```

### 2. Batch Decision Engine & Fee-Drop Cashback (`src/lib/batchEngine.js` & `pricing.js`)

When a student checks out on **Food** or **Instamart**, the Batch engine evaluates three ordered rules and enforces the unit-economics guardrail (`student fee ≥ rider cost per order`):

```mermaid
flowchart TD
    S["Student enters Checkout<br/>(Selects 15 / 30 / 45 min wait window)"] --> Q1{"1. Tag-Along match<br/>within 180s at same<br/>restaurant & gate?"}
    Q1 -- Yes --> R1["Ship Immediately<br/>Split delivery minimum + ₹25 tier"]
    Q1 -- No --> Q2{"2. Open Batch fits<br/>selected wait window?"}
    Q2 -- Yes --> R2["Join Existing Batch<br/>(Auto-pick or choose from open batches)"]
    Q2 -- No --> Q3{"3. Historical fill<br/>probability > 60%?"}
    Q3 -- Yes --> R3["Start New Batch<br/>Lock at 87.5% cap or last 10 min"]
    Q3 -- No --> R4["Recommend Solo Checkout"]

    R2 --> C["Price Drop Cashback:<br/>Tier drops from ₹25 → ₹19 → ₹12 → ₹9<br/>as more students join"]
    R3 --> C
    C --> W["Prepaid: Auto-credited to Swiggy Money<br/>COD: Push alert with revised lower total"]
```

---

## Visual Feature Walkthrough

All screenshots below are captured directly from the live running React prototype:

### 1. Native Student Rewards Unlock & Student Hub

- **Zero first-run friction:** Launches directly into Swiggy's **Food** home screen (`All`, `Gourmet`, `Offers`, `Party`, `Bolt`, `99 Store`), alongside working **Instamart**, **Dineout**, and **Scenes** verticals.
- **Profile → Student Rewards:** Verifies campus domain email (`@pilani.bits-pilani.ac.in`), activates **Swiggy Student Hub** in the top strip with a brief **NEW** red highlight ring, and asks for campus location on first open to pin **BITS Pilani · Main Gate**.

| Verified 5th Tab Unlocked (`Student`) | Student Hub Home (`Map + 4 Pillars`) |
| :---: | :---: |
| <img src="docs/screenshots/02-student-tab-unlock.png" width="320" alt="Student tab unlocked with spotlight badge" /> | <img src="docs/screenshots/03-student-hub-features.png" width="320" alt="Student Hub live map and 4 feature cards" /> |

---

### 2. Swiggy Batch — Native Cart Pooling, Batch Credits & Main Gate OTP

- **Explained in Hub, lived at Checkout:** Opening **Batch** from the Hub explains how pooling lowers delivery fees down to **₹9** and sends users straight to **Order Now** inside Food or Instamart.
- **Real-time Batch Credits (`pricing.js`):** If a batch drops from **₹25 → ₹12**, the extra **₹13** refund hits **Swiggy Money** as **Batch Credits** — automatically stacking alongside live batch discounts on your next order (`-₹14` stacked below).
- **Private Handover Pass:** Even when 6–12 students share one rider trip to **Main Gate**, each order gets an individual 4-digit pickup OTP (e.g., `5750` on `Batch B-6098`) and live rider route map.

| Stackable Batch Credits at Checkout | Live Main Gate Pickup & Personal OTP |
| :---: | :---: |
| <img src="docs/screenshots/04-batch-checkout-credits.png" width="320" alt="Checkout screen applying Batch Credits discount" /> | <img src="docs/screenshots/05-batch-order-otp.png" width="320" alt="Order placed screen with private 4-digit OTP and batch code" /> |

---

### 3. Swiggy Ahead — Semester Timetable & Cart-to-Ahead Planning

- **Two Modes (`Semester` & `Upcoming week`):** Define your recurring Mon–Fri class schedule once and apply it across the semester, or tweak individual days on upcoming calendar dates (e.g., `Sun 20` – `Wed 23 Dec`).
- **Four Auto-Detected Eating Windows:** Highlights free gaps around **Lunch**, **Snacks**, **Dinner**, and **Midnight Cravings** (post-evening classes through late night).
- **Two-Way Meal Adding:** Schedule items directly inside **Swiggy Ahead**, or tap the floating **`Ahead` button** on any restaurant cart bar while browsing to assign dishes into next week's slots for **12% off + ₹0 delivery**.

| Semester Timetable & Dated Upcoming Week | Confirmed Weekly Pass (`12% Off + ₹0 Delivery`) |
| :---: | :---: |
| <img src="docs/screenshots/06-ahead-timetable-dates.png" width="320" alt="Swiggy Ahead dated week pills and semester schedule" /> | <img src="docs/screenshots/07-ahead-weekly-pass.png" width="320" alt="Weekly meals booked confirmation pass" /> |

---

### 4. Below Retail — Bulk Unlocks, Flash Surplus & Closing Bags

Unified three-tab savings engine for hostels and evening campus runs:

1. **Bulk Unlocks (Instamart Pools):** Students across a hostel pool into shared wholesale SKUs (laundry detergent, protein bars, energy drinks) to unlock wholesale unit rates once target orders are met.
2. **Flash Surplus (Instamart Clearouts):** Live per-item clearance cards with per-product photography and real-time remaining stock counters.
3. **Closing Bags (50% Off Before Kitchen Close):** Live restaurant countdown timers (`30 mins` – `1 hr`) opening dedicated **flat 50% off** closing menus directly to cart and UPI checkout.

| Hostel Bulk Unlocks (Instamart) | Flash Surplus Clearouts | Closing Bags (`50% Off` Live Timer) |
| :---: | :---: | :---: |
| <img src="docs/screenshots/08-below-retail-bulk-unlocks.png" width="240" alt="Bulk Unlocks hostel pooling cards" /> | <img src="docs/screenshots/09-below-retail-flash-surplus.png" width="240" alt="Flash Surplus product grid" /> | <img src="docs/screenshots/10-closing-bags-menu.png" width="240" alt="Closing Bags 50 percent off restaurant menu" /> |

---

### 5. Swiggy Spaces — Off-Peak Café Study Desks

Turns quiet café hours (**3 PM – 7 PM**) into affordable productive coworking spaces near campus:
- Inspect real-time **Wi-Fi speed (Mbps)**, **power socket availability**, **noise rating**, **seat count**, and choose **table size (`2 / 3 / 4 / 6` people)** and **duration (`1–3 hrs`)**.
- Pay per seat and receive an instant **QR Counter Pass** (`DO209080`) redeeming **100% of your booking fee** toward coffee and snacks.

<div align="center">
  <img src="docs/screenshots/11-swiggy-spaces-qr-pass.png" width="320" alt="Swiggy Spaces counter QR pass with 100 percent café credit" />
</div>

---

## Interactive Desktop Tour Mode (`WalkthroughPanel` & `GhostCursor`)

Opening the prototype on a desktop viewport (`> 960px`) lets reviewers explore freely or trigger the built-in automated product tour:
- **Smooth Split Choreography:** Phone glides from center to right while the current flowchart step fades cleanly on the left; returns to center automatically when the tour completes or pauses.
- **Human-like Ghost Cursor + Two-Stage Timer Bar:**
  - **Blue bar (`Cursor acting`)** — shows automated pointer travel, realistic clicks, scrolling, and cart additions across all screens.
  - **Red bar (`Read and inspect`)** — pauses smoothly on every key screen and checkout breakdown so viewers can read copy, numbers, and rules before advancing.

---

## Tech Stack & Simulation Engine

- **UI Framework:** React 18 (`useReducer` + centralized campus simulation tick in `src/store/store.jsx`)
- **Motion & Choreography:** Framer Motion 11 (spring screen transitions, phone-frame split glide, Spotlight reveal ring)
- **Bundler:** Vite 6 with dual relative (`./`) and GitHub Pages subpath (`VITE_BASE`) support
- **Pure Client-Side Simulation Engines (`prototype/src/lib/`):**
  - `batchEngine.js` — Tag-Along 180s matching, waitlist eligibility, 87.5%-cap / 10%-timer lock rules, 60% fill-probability gate
  - `pricing.js` — ₹55 → ₹25 → ₹19 → ₹12 → ₹9 tier curve, per-order rider cost guardrail, GST + Batch Credit reconciliation
  - `geofence.js`, `otp.js`, `time.js` — Campus boundary polygon check (`Main Gate`), per-order 4-digit OTPs, accelerated clock simulation

---

## Project Structure

```text
.
├── .github/workflows/
│   └── deploy.yml                  # Automated GitHub Pages CI/CD build & deploy
├── docs/screenshots/               # Verified prototype screenshots displayed in README
├── Swiggy_Final_Master_Document.pdf
├── Swiggy Food for Thought 2.0 - Idea Brief.pdf
├── Swiggy Batch and Swiggy Campus Chapter.pdf
└── prototype/
    ├── index.html
    ├── package.json                # React 18 + Framer Motion + Vite 6
    ├── vite.config.js
    ├── public/images/              # Bundled restaurant, category & Instamart assets
    └── src/
        ├── App.jsx
        ├── components/             # FoodTile, MapCanvas, Icons, McpChip, UI primitives
        ├── data/                   # Campus map, Batches, Ahead schedules, Surplus, Media & MCP seeds
        ├── lib/                    # batchEngine, pricing, geofence, otp, time
        ├── screens/                # 20 screen modules covering all Swiggy + Student Hub flows
        ├── shell/                  # PhoneFrame, BottomNav, TopVerticalHeader, GhostCursor, WalkthroughPanel
        ├── store/store.jsx         # Global reducer state + 1 Hz live batch/credit simulation
        └── styles/                 # Design tokens, typography & component stylesheets
```

---

## Run Locally

### Prerequisites
- **Node.js 18+** and **npm**

### Start Development Server

```bash
cd prototype
npm install
npm run dev
```

Open **[http://localhost:5180](http://localhost:5180)** in your browser. *(On desktop, you can interact freely with the phone or click **Play walkthrough** on the left; on mobile viewports it renders full-bleed.)*

### Production Build

```bash
cd prototype
npm run build
npm run preview
```

To build for a subpath deployment (such as GitHub Pages):

```bash
# Linux / macOS
VITE_BASE="/swiggy-student-hub/" npm run build

# Windows PowerShell
$env:VITE_BASE="/swiggy-student-hub/"; npm run build
```

---

## Case Reference Documents

Included at the repository root for full competition context:
- [`Swiggy_Final_Master_Document.pdf`](Swiggy_Final_Master_Document.pdf) — Complete campus unit economics, batching guardrails, and product design spec
- [`Swiggy Food for Thought 2.0 - Idea Brief.pdf`](Swiggy%20Food%20for%20Thought%202.0%20-%20Idea%20Brief.pdf) — Problem framing and competition brief
- [`Swiggy Batch and Swiggy Campus Chapter.pdf`](Swiggy%20Batch%20and%20Swiggy%20Campus%20Chapter.pdf) — Deep dive into Batch decision logic and campus rollout

<div align="center">

*Built for **Swiggy Food for Thought 2.0** — clickable, stateful, end-to-end.*

</div>
