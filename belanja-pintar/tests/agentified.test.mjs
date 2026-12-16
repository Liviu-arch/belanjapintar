// BelanjaPintar checks: network/manifest/actions agree, basket math is
// exact, refusals change nothing, and the draft dialog shows real details.
// Adapted from the agentify-website template tests for a multi-agent front
// agent (the template assumes the front agent holds every website tool).
// Run: node --test "belanja-pintar/tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { AgentNetwork, validateNetwork } from "../runtime/kernel.js";
import { MarketStore } from "../market.js";
import { App } from "../script.js";
import { registerActions } from "../site-actions.js";
import { registerActions as registerBridge } from "../bridge/bridge-actions.js";
import { AssistantMount } from "../site.js";

const readJson = async (rel) => JSON.parse(await readFile(new URL(rel, import.meta.url), "utf8"));

function collect(register) {
  const defs = new Map();
  register({ register: (def) => defs.set(def.name, def) });
  return defs;
}

test("network validates and front agent matches manifest", async () => {
  const config = await readJson("../belanja_pintar.network.json");
  const manifest = await readJson("../agent-manifest.json");
  const network = new AgentNetwork(config, "belanja_pintar");
  assert.deepEqual(validateNetwork(network).errors, []);
  assert.equal(network.findFrontMan(), manifest.networks[0].front_man);
  assert.deepEqual(manifest.networks[0].sample_queries, config.metadata.sample_queries);
});

test("every manifest action is registered with an effect, and vice versa", async () => {
  const manifest = await readJson("../agent-manifest.json");
  const defs = collect(registerActions);
  assert.deepEqual([...defs.keys()].sort(), [...manifest.actions.agentTools].sort());
  for (const def of defs.values()) {
    assert.ok(["read", "write", "irreversible"].includes(def.effect), def.name);
    assert.ok(def.description.length > 40 && !def.description.includes("TODO"), def.name);
  }
  assert.equal(defs.get("draft_order").effect, "irreversible");
});

test("partner is declared consistently (tools, link_labels, allowed_peers)", async () => {
  const config = await readJson("../belanja_pintar.network.json");
  const manifest = await readJson("../agent-manifest.json");
  const url = "https://grosir-sumber-rezeki.netlify.app/grosir_sumber_rezeki";
  assert.ok(config.link_labels[url]);
  assert.ok(manifest.allowed_peers.includes("https://grosir-sumber-rezeki.netlify.app"));
  const supplier = config.tools.find((t) => t.name === "supplier_specialist");
  assert.ok(supplier.tools.includes(url));
});

test("basket math: add, set, totals, version", () => {
  const s = new MarketStore();
  assert.equal(s.addToBasket("tempe", 2).ok, true); // 2 x 7000
  assert.equal(s.addToBasket("tahu-10", 1).ok, true); // 10000
  assert.equal(s.basketTotalIdr(), 24000);
  assert.equal(s.version, 2);
  const r = s.setBasketQuantities([{ id: "tempe", quantity: 0 }, { id: "bayam-ikat", quantity: 3 }]);
  assert.equal(r.ok, true);
  assert.equal(s.basketTotalIdr(), 10000 + 3 * 4000);
  assert.equal(s.version, 3);
});

test("refusals change nothing", () => {
  const s = new MarketStore();
  s.addToBasket("tempe", 1);
  const before = JSON.stringify(s.getState().basket);
  assert.equal(s.addToBasket("tidak-ada", 1).ok, false);
  assert.equal(s.setBasketQuantities([{ id: "tempe", quantity: 5 }, { id: "nope", quantity: 1 }]).ok, false);
  assert.equal(JSON.stringify(s.getState().basket), before);
});

test("meal plan pricing, budget and substitutes", () => {
  const s = new MarketStore();
  const plan = s.planMealBasket({ mealId: "sayur-lodeh-tempe", servings: 4, budgetIdr: 100000 });
  assert.equal(plan.ok, true);
  // 68000 + 2*7000 + 8000 + 9000 + 11000 + 15000
  assert.equal(plan.totalIdr, 125000);
  assert.equal(plan.withinBudget, false);
  assert.equal(plan.overBudgetByIdr, 25000);
  assert.equal(s.basketTotalIdr(), 0, "plan must not touch the basket");
  const scaled = s.planMealBasket({ mealId: "mie-goreng-sayur", servings: 4 });
  assert.equal(scaled.lines.find((l) => l.id === "mie-telur-200g").quantity, 4);
});

test("dietary flags catch allergens and non-vegan items", () => {
  const s = new MarketStore();
  const r = s.checkDietary({ itemIds: ["pecel-x", "tempe", "kacang-tanah-250g", "ayam-utuh"], dietary: ["vegan"], avoidAllergens: ["peanut"] });
  assert.equal(r.ok, false, "unknown id refused");
  const ok = s.checkDietary({ itemIds: ["tempe", "kacang-tanah-250g", "ayam-utuh"], dietary: ["vegan"], avoidAllergens: ["peanut"] });
  assert.equal(ok.allClear, false);
  assert.ok(ok.flags.some((f) => f.id === "kacang-tanah-250g" && f.issue === "contains peanut"));
  assert.ok(ok.flags.some((f) => f.id === "ayam-utuh" && f.issue === "not vegan"));
  const clear = s.checkDietary({ itemIds: ["bayam-ikat", "bihun-200g"], dietary: ["vegan", "gluten-free"], avoidAllergens: ["egg"] });
  assert.equal(clear.allClear, true);
});

test("substitutes are cheaper and respect allergens", () => {
  const s = new MarketStore();
  s.addToBasket("udang-250g", 1);
  const r = s.suggestSubstitutes({ avoidAllergens: ["shellfish"] });
  assert.equal(r.ok, true);
  assert.ok(r.suggestions.length > 0);
  assert.ok(r.suggestions.every((x) => x.savingTotalIdr > 0 && !x.allergens.includes("shellfish")));
});

test("draft order: stale version/total refused, good draft clears basket", () => {
  const s = new MarketStore();
  s.addToBasket("beras-5kg", 1);
  const state = s.getState();
  const base = { customerName: "Sari", fulfillment: "pickup", expectedVersion: state.basket.version, expectedTotalIdr: state.basket.totalIdr };
  assert.equal(s.draftOrder({ ...base, expectedVersion: 99 }).ok, false);
  assert.equal(s.draftOrder({ ...base, expectedTotalIdr: 1 }).ok, false);
  assert.equal(s.draftOrder({ ...base, fulfillment: "delivery", address: "" }).ok, false);
  const draft = s.draftOrder(base);
  assert.equal(draft.ok, true);
  assert.equal(draft.draftId, "BP-DEMO-0001");
  assert.equal(draft.totalIdr, 68000);
  assert.equal(s.basketTotalIdr(), 0);
});

test("confirmation dialog shows real details and refuses stale calls", () => {
  App.page.setBasketQuantities([{ id: "tempe", quantity: 2 }]);
  const state = App.page.getState();
  const good = AssistantMount.dialogContent({
    action: "draft_order", origin: "http://127.0.0.1:8080", effect: "irreversible",
    arguments: { customerName: "Sari", fulfillment: "pickup", expectedVersion: state.basket.version, expectedTotalIdr: state.basket.totalIdr },
  });
  assert.equal(good.refusal, undefined);
  assert.match(good.details["Total demo"], /Rp14\.000/);
  const stale = AssistantMount.dialogContent({
    action: "draft_order", origin: "http://127.0.0.1:8080", effect: "irreversible",
    arguments: { customerName: "Sari", fulfillment: "pickup", expectedVersion: 999, expectedTotalIdr: 1 },
  });
  assert.match(stale.refusal, /Basket changed/);
  App.page.setBasketQuantities([{ id: "tempe", quantity: 0 }]);
});

test("bridge shares only the public read, exact callers, no basket", () => {
  const defs = collect(registerBridge);
  assert.deepEqual([...defs.keys()], ["get_market_state"]);
  const def = defs.get("get_market_state");
  assert.equal(def.effect, "read");
  assert.equal(def.availability, "bridge");
  assert.ok(!def.callerOrigins.includes("*"));
  const state = def.execute();
  assert.equal(state.demoData, true);
  assert.equal(state.basket, undefined);
  assert.ok(state.catalog.length >= 15);
});

test("page has assistant mount and no template text", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.includes('id="agent-app"') && html.includes('id="assistant-status"'));
  assert.ok(!html.includes("TODO") && !html.includes("<Site name>"));
  assert.match(html, /Demo/);
});
