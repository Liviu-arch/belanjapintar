# Next steps — from local prototype to submitted entry

Deadline: **11 January 2027, 23:00 WIB** (Cognizant Open Agentic Web
Challenge, Devpost; registered solo).

Status 2026-12-16: both sites deployed on Netlify (manual zip deploys, free
plan, account via GitHub Liviu-arch) — main
<https://belanja-pintar.netlify.app/>, partner
<https://grosir-sumber-rezeki.netlify.app/>. Partner wiring swapped to the
hosted URLs, rebuilt, `--check` clean, 17/17 tests pass, `check_partner.mjs`
OK both ways over HTTPS, live CORS/CSP/no-X-Frame-Options headers verified.
Netlify Drop strips dot-folders, so each site carries `well-known/` copies +
`_redirects` rewrites for `/.well-known/`; refresh copies after rebuilds.
Redeploy = upload a fresh zip of the site folder (tests excluded) to the
existing Netlify site. Public repo: <https://github.com/Liviu-arch/belanjapintar> (MIT, pushed
2026-12-16 after a secret/personal-data sweep — clean). Still open: live
model-key chat check (step 1), video (step 5), Devpost submission (step 6).

## 1. Live chat check (before deploying)

- [ ] Serve both sites as in README, open BelanjaPintar, add a low-limit
  provider key in **⚙ AI model settings**.
- [ ] Run every sample query from `agent-manifest.json`, including the one it
  must decline (card payment / delivery tracking).
- [ ] Check the wholesale question shows the consent card naming Grosir
  Sumber Rezeki, that declining gives an honest answer, and that allowing it
  returns a real tier quote.
- [ ] Check the draft flow end to end: basket change by chat, confirmation
  dialog with correct total, draft id in the reply.
- [ ] Delete the saved key setup and close the tab afterwards.

## 2. Deploy both sites on HTTPS

Any static host works (GitHub Pages, Netlify, Cloudflare Pages). Each site
folder is a separate site/root, because the partner network URL is the folder
holding its `agent-manifest.json` plus the network name.

- [x] Deploy `grosir-sumber-rezeki/` → e.g. `https://<host>/` or a subdomain.
- [x] Deploy `belanja-pintar/` → its own origin. Different origins, so the
  consent card and peer policy behave as designed.
- [x] Confirm the host sends the headers in each `_headers` file
  (`Access-Control-Allow-Origin: *` on the public JSON files, CSP on
  `runtime/sandbox-worker.js`). GitHub Pages cannot set headers; if Pages is
  used, check whether its default CORS (`*` on public repos) covers the JSON
  files and note the sandbox-worker CSP gap, or prefer Netlify/Cloudflare.
- [x] Do not send `X-Frame-Options` / `frame-ancestors` for `bridge/`:
  callers load `bridge/action-bridge.html` in a hidden frame.
- [ ] Keep the demo live until winners are announced (challenge requirement).

## 3. Swap localhost partner wiring for the hosted URLs

In `belanja-pintar/belanja_pintar.hocon`:

- [x] `link_labels` key and `supplier_specialist`'s partner tool:
  `http://localhost:8081/grosir_sumber_rezeki` → `https://<partner-host>/grosir_sumber_rezeki`
  (adjust the "How to work" tool name if the URL path changes it).
- [x] `belanja-pintar/agent-manifest.json`: `allowed_peers` →
  `["https://<partner-host>"]`; fix the peer-policy note.
- [x] `belanja-pintar/market.js`: partner `pageUrl`/`networkUrl` in
  `publicState()`, and the partner link in `belanja-pintar/index.html`.
- [x] `belanja-pintar/bridge/bridge-actions.js`: `CALLERS` →
  `["https://<partner-host>"]`.
- [x] `grosir-sumber-rezeki/bridge/bridge-actions.js`: `CALLERS` →
  `["https://<main-host>"]`.
- [x] `grosir-sumber-rezeki/wholesale.js`: shop `pageUrl`.
- [x] Rebuild both networks, re-run `--check`, tests, and
  `check_partner.mjs <partner https URL> --origin https://<main-host>`.
- [x] Update the partner-declared test's expected URL/origin, and README's
  local-address table.

Optional, only with Rio's explicit say-so: widen bridge `callerOrigins` to
`["*"]` for the public demo catalog reads so any agent site can use them.
Default stays exact origins.

## 4. Public repository (OSI license)

- [x] Create the public GitHub repo and push this folder as-is. MIT license
  is in `LICENSE`; Apache attribution for the copied runtime/skill is in
  `NOTICE`. Confirm no keys or personal data anywhere (`grep -ri "api.key"`
  style sweep before pushing).
- [ ] Pull the latest upstream agentic-web first and diff `runtime/`; if the
  runtime changed, re-copy it unchanged into both sites and rebuild. The
  challenge repo evolves quickly.
- [ ] Optionally open a PR adding BelanjaPintar to the upstream
  agentic-websites list so other participants can call it.

## 5. Demo video (narrated, ≤ 5 minutes; check current Devpost limit)

Script beats, in order:

1. Problem in one line: planning market shopping within a budget and dietary
   needs is tedious; stall sites can't talk to each other.
2. Manual page: meal plan form → priced lines, over-budget warning, cheaper
   substitute. (Shows the site works without agents.)
3. Chat: ask in Indonesian for a meal plan within budget; show the basket
   fill via specialist delegation.
4. Dietary: ask about peanut-free vegan options; show flags, honest demo
   caveat.
5. Partner: ask for a wholesale quote; show the consent card, allow it, show
   the tier price coming back from the second site.
6. Draft: confirm dialog with real total → draft id; state plainly it is a
   demo draft, no payment.
7. Close: public network JSON, BYOK, other agent sites can call it; repo and
   live URLs on screen.

Record the real deployed sites, not slides. Keep narration honest about demo
data.

## 6. Devpost submission fields

Prepare, then paste (submission itself is Rio's call):

- [ ] Project name: BelanjaPintar. Tagline: agentic Indonesian market
  shopping — meal, budget, dietary, basket, wholesale partner, draft order.
- [ ] Description: problem, how the five agents divide the work, partner
  linking, deterministic coded tools vs model, demo-data disclosure, what is
  not real (payment/order/delivery), BYOK.
- [ ] Built with: static HTML/CSS/JS, Neuro SAN-style network in HOCON,
  nsdeploy browser runtime via the agentify-website skill.
- [ ] Links: live demo (main site), partner site, public repo, video.
- [ ] Screenshots: page + basket, chat delegation, consent card, draft dialog.
- [ ] Confirm eligibility and rules once more on the official Devpost page
  before submitting (Indonesia not prohibited as checked 2026-12-15;
  recheck video length and repo/license requirements).

## 7. If time remains

- Real stall data import (CSV) instead of the demo catalog, clearly sourced.
- A second partner (e.g. a delivery co-op site) to show multi-peer calls.
- English/Indonesian toggle on the page chrome (chat already follows the
  visitor's language).
