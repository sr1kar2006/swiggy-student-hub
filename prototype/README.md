# Swiggy Student Hub — Food for Thought 2.0 prototype

A working mobile web prototype of the campus loop from our master document:
**Swiggy Batch**, **Swiggy Ahead**, **Below-Retail Campus Supply** and
**Swiggy Spaces**, unlocked free by Student Rewards verification.

It is not a slide. The rule book, the fee ladder, the credit-back, the
geofence, the lock logic and the payment flow are all real code, running on a
simulated clock you can speed up.

---

## Run it

```
npm install
npm run dev
```

Then open **http://localhost:5180**. On Windows you can double-click
`scripts/start.cmd`, which does both steps.

Best viewed in a desktop browser — the page draws a phone frame with an
explanatory panel beside it, which is what you want on camera. Open it on an
actual phone and it goes full-bleed instead.

A page reload always restarts the demo from the splash screen. Nothing is
persisted, by design: every take starts clean.

---

## Driving it

| Key | What it does |
| --- | --- |
| `D` | Director mode — clock speed, jump to a time of day, add students to a Batch, force a lock, land the rider, skip verification, jump to any screen |
| `M` | Swiggy MCP console — every tool call the app has made, tagged LIVE or PROPOSED |
| `Esc` | Close whichever panel is open |

Director mode is also behind a long-press on the status bar, and both panels
have buttons on the desktop panel to the left of the phone.

`DEMO-SCRIPT.md` is a shot-by-shot script for the ~3 minute video, with the
exact taps and the director-mode triggers at each beat.

---

## What actually works

**The Batch rule book** (`src/lib/batchEngine.js`) is the master document's
three questions, implemented literally and answered on screen so a judge can
see the logic rather than take it on trust:

1. Is there a Tag-Along match right now? (3-minute window)
2. Is there an open Batch that fits your wait?
3. Is the fill probability above 60%? If not, it recommends solo checkout.

**The fee engine** (`src/lib/pricing.js`) holds the tier ladder
₹55 → ₹25 → ₹19 → ₹12 → ₹9 by order count, and enforces the hard guardrail
`fee ≥ Swiggy's rider cost per order`. The Economics screen lets you drag the
Batch size and watch both sides of that move.

**The credit-back** is the moment worth recording. You pay the fee for the
Batch size at the time you join. As more students join, the engine recomputes
your tier and refunds the difference to Swiggy Money without being asked — the
order screen, the toast and the Orders list all update.

**Payment runs end to end**: itemised bill, GST, fee tier, tip, Swiggy Money,
then UPI app → 4-digit PIN → bank processing → order placed with your own OTP;
or cards, wallets, net banking, or **COD gated on Student Rewards with the
two-strike rule**. All four features reach a confirmed paid state.

**The geofence and verification** are real flow, simulated data: an iOS-style
location sheet, a campus map with the fence drawn and the four approved Batch
Points, then a scripted Google sign-in that checks the college domain. No real
Google account is contacted and no credentials are ever entered — the screen
says so.

**The simulation** runs at 1 Hz: other students join open Batches, timers run
down, Batches lock at 87.5% of cap or in the last 10% of the timer, the rider
moves along the campus path, the 8-minute wait cap counts down at the gate,
surplus stock depletes and bulk unlock counters rise.

---

## Where things live

```
src/
  lib/          batchEngine, pricing, geofence, time, otp — the engines
  data/
    mcp/        client, adapters, toolCatalog  — the Swiggy MCP layer
    mcp/seed/   food, instamart, dineout       — offline fixtures
    campus.js batches.js surplus.js ahead.js
  store/        store.jsx — state, reducer and the simulation tick
  components/   icons, procedural food art, UI primitives, campus map
  shell/        phone frame, status bar, nav, navigator, MCP console, director
  screens/      16 screen files, ~30 screens
```

See `MCP-NOTES.md` for the tool-by-tool mapping, including how to point this
at the live Swiggy MCP servers.

---

## Design and IP

This is an **original application built in Swiggy's visual language**, not a
copy of the Swiggy app. Every icon, illustration, layout and line of copy here
was written for this prototype. Food imagery is procedurally drawn SVG — there
are no photographs. Restaurant, café and product names are invented. No Swiggy
artwork, screenshot or logo file is used.

Per the competition rules, do not publish or share this prototype publicly
without Swiggy's prior approval.
