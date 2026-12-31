# TokenWork Pitch Deck

An interactive pre-seed investment pitch deck for **TokenWork** — helping Uganda's growing businesses raise equity, legally.

Built using the same design system and code architecture as [AuditLinkTrail PitchDeck](../AuditChain/PitchDeck).

## Running locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel

The app lives in the `PitchDeck` directory of this repository.

1. Import the repository into Vercel.
2. Set **Root Directory** to `PitchDeck` when prompted.
3. Keep the detected Next.js preset. `vercel.json` pins `npm ci` for installs,
   `npm run build` for builds, and `npm run dev` for local Vercel development.
4. Deploy — no environment variables are required.

Each slide has a stable route (`/cover`, `/problem`, and so on), so preview
deployments can be shared with a direct link to any slide.

## Navigation

| Input | Action |
|---|---|
| ↑ / ↓ or ← / → | Previous / next slide |
| Space | Next slide |
| Shift + Space | Previous slide |
| Home / End | First / last slide |
| F | Toggle fullscreen |
| ? | Keyboard help |
| Scroll / Swipe | Navigate slides |

## Typography

Press `?` to open Presentation Controls. The Typography section lets you choose
fonts independently for headings, body text, and labels/numbers. Choices apply to
all slides immediately and are remembered in the browser; **Reset** restores the
Fraunces / Geist / IBM Plex Mono triad.

## Slides

The main story is 13 slides for investors, licensed partners, and regulators.
Technical and legal detail sits in a labelled appendix after the ask.

| # | Slide | Key content |
|---|---|---|
| 01 | Cover | Helping Uganda's growing businesses raise equity, legally |
| 02 | The Problem | 2.57M enterprises, 25% credit access, CMA quote on bank loans |
| 03 | The Opportunity | Market cap 5×, investor accounts 7.5×, fund assets 8.2× |
| 04 | The Insight | Tokens don't fix this. Enforceable rights do. |
| 05 | The Solution | One path from needing capital to owning a share |
| 06 | How It Works | Four plain steps: papers, review, investor commit, ownership record |
| 07 | Trust | Licensed partners, AI assists, CMA sandbox route |
| 08 | First Customers | Exporting agro-processors; Uganda first |
| 09 | Business Model | We earn when capital moves; no fee numbers |
| 10 | Why Now | 2025 rules, investor growth, and usable rails |
| 11 | Roadmap | Eight-week Bridge MVP, then phased expansion |
| 12 | Team | Foundation Stone Algorithms studio |
| 13 | The Ask | Pre-seed $350,000; use of funds; closing line |
| A1 | Appendix · Sources | Public validation and source links |
| A2 | Appendix · Technology | Rust · PostgreSQL · Solana · Next.js |
| A3 | Appendix · AI Guardrails | 3 bounded MVP agents |
| A4 | Appendix · MVP Criteria | 21 acceptance criteria |
| A5 | Appendix · Legal | CMA framework and open decisions D1–D10 |
| A6 | Appendix · Research | Market research forms |

## Notes

- All data cited from public sources (CMA Uganda, World Bank, GROW/MGLSD, 2025–2026).
- Demonstration flows are simulated. No live settlement, no legally effective issuance.
- Pre-seed amounts: $350,000. UGX figures use 4,341 per USD on 31 Dec 2026.
