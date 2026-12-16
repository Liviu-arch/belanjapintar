// Grosir Sumber Rezeki checks: network/manifest/actions agree, bulk tier
// math is exact, and the bridge shares only reads to exact callers.
// Run: node --test "grosir-sumber-rezeki/tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { AgentNetwork, validateNetwork } from "../runtime/kernel.js";
import { WholesaleStore } from "../wholesale.js";
import { registerActions } from "../site-actions.js";
import { registerActions as registerBridge } from "../bridge/bridge-actions.js";

const readJson = async (rel) => JSON.parse(await readFile(new URL(rel, import.meta.url), "utf8"));
function collect(register) {
  const defs = new Map();
  register({ register: (def) => defs.set(def.name, def) });
  return defs;
}

test("network validates and front agent matches manifest", async () => {
  const config = await readJson("../grosir_sumber_rezeki.network.json");
  const manifest = await readJson("../agent-manifest.json");
  const network = new AgentNetwork(config, "grosir_sumber_rezeki");
  assert.deepEqual(validateNetwork(network).errors, []);
  assert.equal(network.findFrontMan(), manifest.networks[0].front_man);
  assert.deepEqual(manifest.networks[0].sample_queries, config.metadata.sample_queries);
});

test("actions match manifest and are all reads", async () => {
  const manifest = await readJson("../agent-manifest.json");
  const defs = collect(registerActions);
  assert.deepEqual([...defs.keys()].sort(), [...manifest.actions.agentTools].sort());
  for (const def of defs.values()) assert.equal(def.effect, "read");
});

test("bulk quote tier math", () => {
  const s = new WholesaleStore();
  const q = s.quoteBulkPrice({ lines: [
    { id: "minyak-karton-12l", quantity: 5 },   // tier 214000
    { id: "beras-karung-25kg", quantity: 2 },   // tier 315000
  ]});
  assert.equal(q.ok, true);
  assert.equal(q.totalIdr, 5 * 214000 + 2 * 315000);
  assert.equal(q.lines[0].nextTier.minQty, 20);
  assert.equal(q.totalSavingVsRetailIdr, 5 * (252000 - 214000) + 2 * (340000 - 315000));
  assert.equal(s.quoteBulkPrice({ lines: [{ id: "nope", quantity: 1 }] }).ok, false);
  assert.equal(s.quoteBulkPrice({ lines: [] }).ok, false);
});

test("bridge shares both reads to the exact BelanjaPintar origin only", () => {
  const defs = collect(registerBridge);
  assert.deepEqual([...defs.keys()].sort(), ["get_wholesale_state", "quote_bulk_price"]);
  for (const def of defs.values()) {
    assert.equal(def.effect, "read");
    assert.equal(def.availability, "bridge");
    assert.deepEqual(def.callerOrigins, ["https://belanja-pintar.netlify.app"]);
  }
  const quote = defs.get("quote_bulk_price").execute({ lines: [{ id: "telur-peti-15kg", quantity: 10 }] });
  assert.equal(quote.totalIdr, 10 * 361000);
});

test("page has assistant mount and demo disclosure", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.includes('id="agent-app"') && !html.includes("TODO"));
  assert.match(html, /Demo/);
});
