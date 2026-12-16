# BelanjaPintar — an agentic market-shopping site

BelanjaPintar is a working first prototype for the Cognizant Open Agentic Web
Challenge. A visitor says what they want to cook, their budget, and any dietary
needs. A small network of agents then prices a basket from Indonesian market
stall catalogs on the page, suggests cheaper substitutes, checks dietary and
allergen labels, asks a partner wholesale site for bulk prices, and drafts an
order that the visitor confirms in a dialog.

Everything is static HTML, CSS, and JavaScript. There is no backend. The agent
network runs in the visitor's browser on the visitor's own LLM key (BYOK),
using the official browser runtime from
[cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web),
copied unchanged into each site.

**Honest status:** both sites are deployed on HTTPS (2026-12-16) and the
partner link points at the hosted wholesale site, but this is not a submitted
entry yet: no demo video, no Devpost submission, and no live chat with a real
model key has been run yet. All stalls, prices, and stock are fictional demo
data, labelled as demo on both pages and in every state the agents read. No
real order, payment, reservation, or delivery exists. What has been verified
is listed under "Verification".

- Main site: <https://belanja-pintar.netlify.app/>
- Partner site: <https://grosir-sumber-rezeki.netlify.app/>

## The two sites

| Folder | What it is | Live address | Local address |
| --- | --- | --- | --- |
| `belanja-pintar/` | Main site: 4 demo stalls, 20 items, 5 meal plans, basket, draft order | `https://belanja-pintar.netlify.app/` | `http://127.0.0.1:8080/` |
| `grosir-sumber-rezeki/` | Partner wholesale site: 6 bulk items with quantity price tiers | `https://grosir-sumber-rezeki.netlify.app/` | `http://localhost:8081/` |
| `tools/agentify-website/` | The official agentify-website skill, copied so the repo can rebuild and serve itself | — |

The two local addresses use different hostnames on purpose: on one hostname,
the runtime's local key cookie would reach the partner site too.

### Agent network (`belanja_pintar`)

Five agents, plain delegation, no AAOSA. The front agent talks to the visitor;
specialists own the tools, and only the order desk can create a draft.

| Agent | Tools |
| --- | --- |
| `belanja_assistant` (front) | `website_get_market_state`, delegates to the four specialists |
| `basket_budget_specialist` | get state, `website_plan_meal_basket`, `website_suggest_substitutes`, `website_add_to_basket`, `website_set_basket_quantities` |
| `dietary_specialist` | get state, `website_check_dietary` |
| `supplier_specialist` | get state, partner network `https://grosir-sumber-rezeki.netlify.app/grosir_sumber_rezeki` |
| `order_desk_specialist` | get state, `website_draft_order` (irreversible, visitor confirms) |

The page buttons, the forms, and the agents all call the same `App.page`
methods in `belanja-pintar/script.js`, which wrap the business rules in
`belanja-pintar/market.js`. `site-actions.js` only registers those methods as
agent tools with an effect (`read`, `write`, or `irreversible`) and a JSON
schema. Meal pricing, budget checks, substitute search, dietary flags, and
basket math are deterministic code, not model guesswork. The draft refuses a
stale basket version or total, so what the visitor confirms is what gets
drafted.

### Partner link

`supplier_specialist` calls the wholesale site as a peer agent network, the
way the official linking rules describe: the partner's full network URL in
its `tools`, a `link_labels` entry for the consent card, and the partner
origin in `allowed_peers` with a closed peer policy. Before anything is sent,
the visitor agrees on a consent card. The partner then runs in the visitor's
browser on the visitor's key and can use the two reads its bridge shares with
this site's origin: `get_wholesale_state` and `quote_bulk_price`.

In the other direction, BelanjaPintar shares one bridge read,
`get_market_state`, with exact caller origins only (the hosted partner). It returns the public demo catalog and meals, never a visitor's
basket.

## Run it

You need Node.js 22 or newer. From this folder:

```shell
# terminal 1 — partner (optional locally: the shipped wiring already points
# at the hosted partner; serve this only to test partner changes)
node tools/agentify-website/scripts/serve_site.mjs grosir-sumber-rezeki --host localhost --port 8081

# terminal 2 — main site
node tools/agentify-website/scripts/serve_site.mjs belanja-pintar --host 127.0.0.1 --port 8080
```

Open <http://127.0.0.1:8080/>. The page works without any key: plan a meal,
fill the basket, make a demo draft. For the assistant, expand **⚙ AI model
settings**, add your own provider key (or connect OpenRouter/Otari), and save.
Use a key with a low spending limit locally: on loopback hosts the runtime
keeps saved setups, key included, in a cookie other local pages can read.
Delete the setup and close the tab when you are done.

Try: *"Rencanakan sayur lodeh tempe untuk 4 orang dengan anggaran
Rp150.000"*, then ask it to put the plan in the basket, then ask for the
wholesale price of cooking oil — that last one shows the partner consent card.

## Rebuild and test

The `.hocon` files are the source of truth for the published network JSON.
Never edit the generated files by hand; change the HOCON or manifest and
rebuild.

```shell
node tools/agentify-website/scripts/build_network.mjs belanja-pintar/belanja_pintar.hocon --manifest belanja-pintar/agent-manifest.json
node tools/agentify-website/scripts/build_network.mjs grosir-sumber-rezeki/grosir_sumber_rezeki.hocon --manifest grosir-sumber-rezeki/agent-manifest.json

# check without writing
node tools/agentify-website/scripts/build_network.mjs belanja-pintar/belanja_pintar.hocon --manifest belanja-pintar/agent-manifest.json --check
node tools/agentify-website/scripts/build_network.mjs grosir-sumber-rezeki/grosir_sumber_rezeki.hocon --manifest grosir-sumber-rezeki/agent-manifest.json --check

node --test "belanja-pintar/tests/*.test.mjs" "grosir-sumber-rezeki/tests/*.test.mjs"

# with both sites served as above
node tools/agentify-website/scripts/check_partner.mjs https://grosir-sumber-rezeki.netlify.app/grosir_sumber_rezeki --origin https://belanja-pintar.netlify.app
node tools/agentify-website/scripts/check_partner.mjs https://belanja-pintar.netlify.app/belanja_pintar
```

## Verification (2026-12-16, deployed)

- Both sites live on Netlify (manual zip deploys, free plan):
  <https://belanja-pintar.netlify.app/> and
  <https://grosir-sumber-rezeki.netlify.app/>, different origins.
- Partner wiring swapped from localhost to the hosted URLs (`tools`,
  `link_labels`, `allowed_peers`, both bridge `callerOrigins`, page links);
  both networks rebuilt, both `--check` runs clean, 17/17 tests pass.
- `check_partner.mjs` passes against the HTTPS partner from the main origin,
  and against the main site from the partner origin.
- Live headers verified: `Access-Control-Allow-Origin: *` on
  `agent-manifest.json`, `*.network.json`, `links.json`, `agent-mcp.json`,
  and both `.well-known` files; CSP on `runtime/sandbox-worker.js`; no
  `X-Frame-Options` on `bridge/action-bridge.html`.
- Netlify Drop strips dot-folders from manual zip deploys, so each site also
  carries `well-known/` copies plus `_redirects` rewrites serving them at
  `/.well-known/`. Refresh those copies whenever a rebuild changes
  `.well-known/`.

## Verification (2026-12-15, local)

- Both builds clean, no errors or warnings; both `--check` runs report the
  generated files up to date.
- 17/17 Node tests pass: network validation, manifest/action agreement,
  basket and bulk-tier math, refusal atomicity, dietary flags, substitute
  savings, stale-version draft refusal, confirmation-dialog details, bridge
  caller restrictions.
- Both sites served with the skill's server: index, `agent-manifest.json`,
  `*.network.json`, `links.json`, `agent-mcp.json`, both `.well-known` files,
  and `bridge/action-bridge.html` all return 200; the public JSON files carry
  `Access-Control-Allow-Origin: *`.
- `check_partner.mjs` passes both ways: the wholesale partner can be called
  from BelanjaPintar's origin, and BelanjaPintar can be called from other
  sites.

Not yet verified: a live chat turn with a real model key, including the
partner consent card and a full delegation chain. The tests use the real
runtime and page code but no LLM provider.

## Spec compliance checklist

Against `docs/worldwide_agentic_web_mvp_spec.md` in the upstream repo. This
is a self-assessment from the checks above, not a certification.

Done:

- [x] Public JSON agent network (`belanja_pintar.network.json`), generated
  from HOCON by the official build script and validated by the runtime.
- [x] `agent-manifest.json` with network name, front agent, network file,
  LLM router, closed peer policy, and action registry.
- [x] `links.json` published alongside the manifest.
- [x] Browser execution with the official runtime, copied unchanged; no
  server-side code.
- [x] BYOK model settings in the page; the site host pays for no model calls.
- [x] Site actions as `website_*` tools with JSON schemas and effects;
  the irreversible draft needs visitor confirmation with real details.
- [x] Peer composition: partner network referenced by URL, consent card,
  `allowed_peers` policy, bridge-shared reads with exact caller origins.
- [x] Discovery files generated: `agent-mcp.json`,
  `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`.
- [x] CORS on the public files via the skill server locally, and `_headers`
  files for static hosting.

Not done yet:

- [x] HTTPS deployment: both sites on Netlify, different origins, `_headers`
  sent by the host (verified 2026-12-16).
- [x] Partner URL hosted: https network URL in `tools`, `link_labels`, and
  `allowed_peers`; bridge `callerOrigins` on both sites point at each other's
  hosted origin; rebuilt and re-checked (2026-12-16).
- [ ] Live model-key chat check, including partner consent and decline paths.
- [ ] Demo video and Devpost submission (see `NEXT_STEPS.md`).
- [ ] Listing in the upstream agentic-websites directory.

Known limits inherited from the runtime/skill: `write` actions (basket
changes) run without a confirmation dialog; the consent card shows only the
first 140 characters of a partner request; a partner that never answers
leaves the chat waiting until reload; network instructions are public.

## Licenses

Original code here is MIT (see `LICENSE`). The copied runtime in each site
and the skill under `tools/agentify-website/` stay under Apache License 2.0
from cognizant-ai-labs/agentic-web; see `NOTICE`.
