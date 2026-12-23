# SAFAR — Independent J&K Fare & Route Reference

> **Independent civic project:** SAFAR is not affiliated with or operated by the Government of Jammu and Kashmir. Fare information is published only after independent verification against official Gazette notifications and schedules.

**Current status:** Fare verification framework under development. **Unverified records are withheld from passenger-facing results.**

| Coverage Metric | Current Status |
|---|---|
| Verified vehicle tariffs | **0 / 11** (`needs_review` — awaiting official S.O. 126 PDF & implementing schedules) |
| Verified priority corridors | **0 / 8** (`distanceSource: "unverified_placeholder"`) |
| Offline app-shell PWA | **Not yet implemented** (no Service Worker or `manifest.webmanifest` yet; only `localStorage` tariff caching exists) |
| Grievance directory | Emergency (`112`, `108`, `181`), NHAI (`1033`), JKRTC (`9149473175` / portal); district RTO/ARTO & Traffic Police pending verification |

---

## Scope & Product Positioning

SAFAR focuses on the passenger fare-transparency gap for unpartnered commercial transport across Jammu & Kashmir (Sumos, Matadors, Tata Magic, Vikram Tempos, autos, e-autos, e-rickshaws, and private taxis). It does **not** provide live GPS tracking, crowd status, ticketing, or payment processing.

## Evidence & Review Methodology

1. Every legal order must be recorded in [public/data/legal-orders.json](public/data/legal-orders.json) with its Gazette number, issue date, effective window, supersession chain, official HTTPS source URL, and SHA-256 document hash.
2. Tariffs in [public/data/tariffs.json](public/data/tariffs.json) remain `needs_review` until independently verified against the source PDF.
3. Corridors in [public/data/corridors.json](public/data/corridors.json) remain `verified: false` until distances and stage tables are verified.
4. Runtime guards (`verifyTariffEntry`, `calculateStatutoryFare`, `calculateFareQuote`) fail closed and withhold numeric fares unless `verificationStatus === "verified"`, provenance is complete, and the effective window (IST `+05:30`) matches.

## Current Features

- **Fail-closed fare checker (`FareScreen`)** — single responsive From → To → Vehicle → Fare flow that shows *"Fare not yet verified."* instead of guessing.
- **Non-accusatory fare comparison (`FareComparisonPanel`)** — compares an entered amount against a verified benchmark without making legal findings, and builds an editable, privacy-minimized external message draft (*SAFAR does not submit complaints*).
- **SAFAR Fare Reference Slip (`ConductorSlipModal`)** — personal offline QR journey record explicitly labelled **Not a Government-Issued Ticket**.
- **Source-verified contact directory (`src/data/contacts.js`)** — separates emergency, NHAI (`1033`), and JKRTC (`9149473175`) enquiries with scope limitations and official links.

## Security Model & Limitations

- `sourceFileHash` identifies the original Gazette PDF (verified in the publishing pipeline, not in the browser).
- Synced JSON tariff protection currently enforces schema validation, `CURRENT_SUPERSEDES` precedence, and per-vehicle revocation rules — **detached asymmetric payload signing (e.g. Ed25519) is planned and not yet implemented**.
- `public/data/tariffs.json` does not yet model stage slabs, waiting charges, night surcharges, or luggage charges; explicit rounding rules must be confirmed against the official PDF before enabling any tariff.
- Advisories are currently static reference rules, not live road-status assurance.
- Self-hosted Urdu/Kashmiri font file (`public/fonts/NotoNastaliqUrdu-Regular.woff2`) is not yet bundled.

## Corrections & Updates

To report an erroneous rate, outdated notification, or missing corridor source, open an issue in this repository with the official Gazette/order reference, page/clause number, and date.

## Development & Verification

Requires **Node.js `24.x`**.

```bash
npm ci
npm run typecheck   # tsc --noEmit && tsc -p tsconfig.tests.json --noEmit
npm test            # Node native test runner (node --test)
npm run build       # Vite production build -> dist/
```

Tech stack: React 18, Vite 6, Tailwind CSS 3, Lucide React, `qrcode`, TypeScript 7 (`// @ts-check` on core JS modules), `node --test`.
