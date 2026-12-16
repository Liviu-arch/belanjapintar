// BelanjaPintar demo market data and business rules.
// All stalls, prices and stock notes below are fictional demo data, labelled as
// such on the page and in every state read. Nothing here talks to a server,
// takes payment, or places a real order.

export const STALLS = [
  { id: "sayur-bu-tini", name: "Warung Sayur Bu Tini", kind: "Sayuran & bumbu dapur", hours: "05.30-13.00 WIB (demo)" },
  { id: "daging-pak-haji", name: "Lapak Daging Pak Haji", kind: "Ayam, daging & telur", hours: "05.30-12.00 WIB (demo)" },
  { id: "sembako-makmur", name: "Toko Sembako Makmur", kind: "Beras, minyak & bahan pokok", hours: "06.00-20.00 WIB (demo)" },
  { id: "ikan-segar", name: "Lapak Ikan Segar Pagi", kind: "Ikan & hasil laut", hours: "05.00-11.00 WIB (demo)" },
];

// dietary: tags the item satisfies. allergens: allergens it contains.
export const CATALOG = [
  { id: "beras-5kg", name: "Beras medium 5 kg", stallId: "sembako-makmur", unit: "karung 5 kg", priceIdr: 68000, category: "pokok", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: [] },
  { id: "beras-merah-1kg", name: "Beras merah 1 kg", stallId: "sembako-makmur", unit: "pack 1 kg", priceIdr: 24000, category: "pokok", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: [] },
  { id: "minyak-goreng-1l", name: "Minyak goreng 1 L", stallId: "sembako-makmur", unit: "botol 1 L", priceIdr: 21000, category: "pokok", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: [] },
  { id: "mie-telur-200g", name: "Mie telur kering 200 g", stallId: "sembako-makmur", unit: "pack 200 g", priceIdr: 9000, category: "pokok", dietary: ["vegetarian", "halal"], allergens: ["gluten", "egg"] },
  { id: "bihun-200g", name: "Bihun beras 200 g", stallId: "sembako-makmur", unit: "pack 200 g", priceIdr: 8000, category: "pokok", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: [] },
  { id: "ayam-utuh", name: "Ayam utuh segar", stallId: "daging-pak-haji", unit: "ekor ±1 kg", priceIdr: 42000, category: "protein", dietary: ["halal", "gluten-free"], allergens: [] },
  { id: "telur-1kg", name: "Telur ayam 1 kg", stallId: "daging-pak-haji", unit: "1 kg (±16 butir)", priceIdr: 29000, category: "protein", dietary: ["vegetarian", "halal", "gluten-free"], allergens: ["egg"] },
  { id: "tempe", name: "Tempe kedelai", stallId: "sayur-bu-tini", unit: "papan ±400 g", priceIdr: 7000, category: "protein", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: ["soy"] },
  { id: "tahu-10", name: "Tahu putih isi 10", stallId: "sayur-bu-tini", unit: "pack isi 10", priceIdr: 10000, category: "protein", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: ["soy"] },
  { id: "ikan-kembung-500g", name: "Ikan kembung 500 g", stallId: "ikan-segar", unit: "500 g", priceIdr: 26000, category: "protein", dietary: ["halal", "gluten-free"], allergens: ["fish"] },
  { id: "udang-250g", name: "Udang kupas 250 g", stallId: "ikan-segar", unit: "250 g", priceIdr: 38000, category: "protein", dietary: ["halal", "gluten-free"], allergens: ["shellfish"] },
  { id: "bayam-ikat", name: "Bayam hijau", stallId: "sayur-bu-tini", unit: "ikat", priceIdr: 4000, category: "sayur", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: [] },
  { id: "kangkung-ikat", name: "Kangkung", stallId: "sayur-bu-tini", unit: "ikat", priceIdr: 3500, category: "sayur", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: [] },
  { id: "wortel-500g", name: "Wortel 500 g", stallId: "sayur-bu-tini", unit: "500 g", priceIdr: 9000, category: "sayur", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: [] },
  { id: "kol", name: "Kol/kubis", stallId: "sayur-bu-tini", unit: "buah ±800 g", priceIdr: 8000, category: "sayur", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: [] },
  { id: "santan-200ml", name: "Santan instan 200 ml", stallId: "sembako-makmur", unit: "kotak 200 ml", priceIdr: 11000, category: "bumbu", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: [] },
  { id: "bumbu-dapur-pack", name: "Paket bumbu dapur (bawang, cabai, kunyit, jahe)", stallId: "sayur-bu-tini", unit: "paket", priceIdr: 15000, category: "bumbu", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: [] },
  { id: "kacang-tanah-250g", name: "Kacang tanah kupas 250 g", stallId: "sembako-makmur", unit: "250 g", priceIdr: 12000, category: "bumbu", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: ["peanut"] },
  { id: "susu-uht-1l", name: "Susu UHT 1 L", stallId: "sembako-makmur", unit: "kotak 1 L", priceIdr: 19000, category: "minuman", dietary: ["vegetarian", "halal", "gluten-free"], allergens: ["milk"] },
  { id: "kopi-bubuk-200g", name: "Kopi bubuk robusta 200 g", stallId: "sembako-makmur", unit: "pack 200 g", priceIdr: 26000, category: "minuman", dietary: ["vegan", "vegetarian", "halal", "gluten-free"], allergens: [] },
];

// A meal is a shopping list for `baseServings` people; quantities are whole
// catalog units and scale by rounding up, so a plan never under-buys.
export const MEALS = [
  { id: "nasi-ayam-goreng", name: "Nasi ayam goreng + sayur", baseServings: 4, lines: [
    { id: "beras-5kg", quantity: 1 }, { id: "ayam-utuh", quantity: 1 },
    { id: "minyak-goreng-1l", quantity: 1 }, { id: "bumbu-dapur-pack", quantity: 1 },
    { id: "kangkung-ikat", quantity: 2 } ] },
  { id: "sayur-lodeh-tempe", name: "Sayur lodeh + tempe goreng", baseServings: 4, lines: [
    { id: "beras-5kg", quantity: 1 }, { id: "tempe", quantity: 2 },
    { id: "kol", quantity: 1 }, { id: "wortel-500g", quantity: 1 },
    { id: "santan-200ml", quantity: 1 }, { id: "bumbu-dapur-pack", quantity: 1 } ] },
  { id: "mie-goreng-sayur", name: "Mie goreng sayur + telur", baseServings: 2, lines: [
    { id: "mie-telur-200g", quantity: 2 }, { id: "telur-1kg", quantity: 1 },
    { id: "kol", quantity: 1 }, { id: "wortel-500g", quantity: 1 },
    { id: "bumbu-dapur-pack", quantity: 1 } ] },
  { id: "soto-ayam", name: "Soto ayam", baseServings: 4, lines: [
    { id: "beras-5kg", quantity: 1 }, { id: "ayam-utuh", quantity: 1 },
    { id: "telur-1kg", quantity: 1 }, { id: "bihun-200g", quantity: 1 },
    { id: "kol", quantity: 1 }, { id: "bumbu-dapur-pack", quantity: 1 } ] },
  { id: "pecel-sayur", name: "Pecel sayur + tahu tempe", baseServings: 2, lines: [
    { id: "bayam-ikat", quantity: 2 }, { id: "kangkung-ikat", quantity: 1 },
    { id: "wortel-500g", quantity: 1 }, { id: "tahu-10", quantity: 1 },
    { id: "tempe", quantity: 1 }, { id: "kacang-tanah-250g", quantity: 1 } ] },
];

export const DIETARY_TAGS = ["vegan", "vegetarian", "halal", "gluten-free"];
export const ALLERGENS = ["egg", "milk", "peanut", "soy", "fish", "shellfish", "gluten"];

const byId = new Map(CATALOG.map((item) => [item.id, item]));
const stallName = (id) => STALLS.find((s) => s.id === id)?.name ?? id;
export const formatIdr = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");

function pricedLine(id, quantity) {
  const item = byId.get(id);
  return {
    id, name: item.name, stall: stallName(item.stallId), unit: item.unit,
    quantity, unitPriceIdr: item.priceIdr, lineTotalIdr: item.priceIdr * quantity,
    dietary: [...item.dietary], allergens: [...item.allergens],
  };
}

function flagsFor(lines, dietary = [], avoidAllergens = []) {
  const flags = [];
  for (const line of lines) {
    const item = byId.get(line.id);
    for (const tag of dietary) {
      if (!item.dietary.includes(tag)) flags.push({ id: line.id, name: line.name, issue: `not ${tag}` });
    }
    for (const allergen of avoidAllergens) {
      if (item.allergens.includes(allergen)) flags.push({ id: line.id, name: line.name, issue: `contains ${allergen}` });
    }
  }
  return flags;
}

function cheaperAlternatives(item, avoidAllergens = [], dietary = []) {
  return CATALOG
    .filter((c) => c.category === item.category && c.id !== item.id && c.priceIdr < item.priceIdr)
    .filter((c) => !c.allergens.some((a) => avoidAllergens.includes(a)))
    .filter((c) => dietary.every((tag) => c.dietary.includes(tag)))
    .sort((a, b) => a.priceIdr - b.priceIdr)
    .map((c) => ({
      id: c.id, name: c.name, stall: stallName(c.stallId), unit: c.unit,
      unitPriceIdr: c.priceIdr, savingPerUnitIdr: item.priceIdr - c.priceIdr,
      dietary: [...c.dietary], allergens: [...c.allergens],
    }));
}

/**
 * One visitor's basket plus the latest draft order. The page, the agent
 * actions and the tests all drive this same class.
 */
export class MarketStore {
  constructor() {
    this.basket = new Map(); // id -> quantity
    this.version = 0;
    this.latestDraft = null;
    this.draftCount = 0;
  }

  catalogIds() { return CATALOG.map((i) => i.id); }
  mealIds() { return MEALS.map((m) => m.id); }

  basketLines() {
    return [...this.basket.entries()].map(([id, q]) => pricedLine(id, q));
  }

  basketTotalIdr() {
    return this.basketLines().reduce((sum, l) => sum + l.lineTotalIdr, 0);
  }

  /** Public facts only: what another agent site may read through the bridge. */
  publicState() {
    return {
      demoData: true,
      note: "Fictional demo stalls and prices. No real order, payment or delivery exists.",
      currency: "IDR",
      stalls: STALLS,
      catalog: CATALOG.map((i) => ({ ...i, stall: stallName(i.stallId) })),
      meals: MEALS.map((m) => ({ id: m.id, name: m.name, baseServings: m.baseServings })),
      dietaryTags: DIETARY_TAGS,
      allergens: ALLERGENS,
      partner: {
        name: "Grosir Sumber Rezeki (demo wholesale partner)",
        pageUrl: "https://grosir-sumber-rezeki.netlify.app/",
        networkUrl: "https://grosir-sumber-rezeki.netlify.app/grosir_sumber_rezeki",
        note: "Bulk-price quotes only; local demo address, replaced by the hosted https URL before publishing.",
      },
    };
  }

  getState() {
    return {
      ...this.publicState(),
      basket: {
        lines: this.basketLines(),
        totalIdr: this.basketTotalIdr(),
        totalFormatted: formatIdr(this.basketTotalIdr()),
        version: this.version,
      },
      latestDraft: this.latestDraft,
    };
  }

  addToBasket(id, quantity) {
    if (!byId.has(id)) return { ok: false, reason: `Unknown item id: ${id}` };
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      return { ok: false, reason: "Quantity must be a whole number from 1 to 100." };
    }
    this.basket.set(id, (this.basket.get(id) ?? 0) + quantity);
    this.version += 1;
    return { ok: true, basket: this.getState().basket };
  }

  setBasketQuantities(lines) {
    if (!Array.isArray(lines) || lines.length === 0) {
      return { ok: false, reason: "Give at least one line with id and quantity." };
    }
    // Validate every line before changing any, so a bad line changes nothing.
    for (const line of lines) {
      if (!byId.has(line?.id)) return { ok: false, reason: `Unknown item id: ${line?.id}` };
      if (!Number.isInteger(line.quantity) || line.quantity < 0 || line.quantity > 100) {
        return { ok: false, reason: `Quantity for ${line.id} must be a whole number from 0 to 100.` };
      }
    }
    for (const line of lines) {
      if (line.quantity === 0) this.basket.delete(line.id);
      else this.basket.set(line.id, line.quantity);
    }
    this.version += 1;
    return { ok: true, basket: this.getState().basket };
  }

  /** Price a meal plan without touching the basket. */
  planMealBasket({ mealId, servings, budgetIdr = null, dietary = [], avoidAllergens = [] } = {}) {
    const meal = MEALS.find((m) => m.id === mealId);
    if (!meal) return { ok: false, reason: `Unknown meal id: ${mealId}. Known meals: ${this.mealIds().join(", ")}` };
    if (!Number.isInteger(servings) || servings < 1 || servings > 50) {
      return { ok: false, reason: "Servings must be a whole number from 1 to 50." };
    }
    const factor = servings / meal.baseServings;
    const lines = meal.lines.map((l) => pricedLine(l.id, Math.max(1, Math.ceil(l.quantity * factor))));
    const totalIdr = lines.reduce((s, l) => s + l.lineTotalIdr, 0);
    const substitutes = lines
      .map((line) => {
        const alt = cheaperAlternatives(byId.get(line.id), avoidAllergens, dietary)[0];
        return alt ? { forId: line.id, forName: line.name, quantity: line.quantity, ...alt, savingTotalIdr: alt.savingPerUnitIdr * line.quantity } : null;
      })
      .filter(Boolean);
    return {
      ok: true, demoData: true, meal: { id: meal.id, name: meal.name },
      servings, lines, totalIdr, totalFormatted: formatIdr(totalIdr),
      budgetIdr,
      withinBudget: budgetIdr == null ? null : totalIdr <= budgetIdr,
      overBudgetByIdr: budgetIdr == null ? null : Math.max(0, totalIdr - budgetIdr),
      dietaryFlags: flagsFor(lines, dietary, avoidAllergens),
      cheaperSubstitutes: substitutes,
      note: "Plan only: the basket was not changed. Add the lines to apply it.",
    };
  }

  suggestSubstitutes({ id = null, dietary = [], avoidAllergens = [] } = {}) {
    const targets = id ? [id] : [...this.basket.keys()];
    if (targets.length === 0) return { ok: false, reason: "The basket is empty and no item id was given." };
    const suggestions = [];
    for (const targetId of targets) {
      const item = byId.get(targetId);
      if (!item) return { ok: false, reason: `Unknown item id: ${targetId}` };
      const quantity = this.basket.get(targetId) ?? 1;
      for (const alt of cheaperAlternatives(item, avoidAllergens, dietary).slice(0, 2)) {
        suggestions.push({
          forId: targetId, forName: item.name, quantity, ...alt,
          savingTotalIdr: alt.savingPerUnitIdr * quantity,
        });
      }
    }
    return { ok: true, demoData: true, suggestions };
  }

  checkDietary({ itemIds = null, dietary = [], avoidAllergens = [] } = {}) {
    const ids = itemIds ?? [...this.basket.keys()];
    if (!Array.isArray(ids) || ids.length === 0) {
      return { ok: false, reason: "Give itemIds, or add items to the basket first." };
    }
    for (const id of ids) if (!byId.has(id)) return { ok: false, reason: `Unknown item id: ${id}` };
    const lines = ids.map((id) => pricedLine(id, this.basket.get(id) ?? 1));
    const flags = flagsFor(lines, dietary, avoidAllergens);
    return {
      ok: true, demoData: true, checked: lines, dietary, avoidAllergens,
      flags, allClear: flags.length === 0,
      note: "Demo labels only. Always confirm allergens with the stall before eating.",
    };
  }

  /** Read-only check the confirmation dialog and draftOrder both run first. */
  checkDraftOrder({ customerName, fulfillment, address = "", expectedVersion, expectedTotalIdr } = {}) {
    if (this.basket.size === 0) return { ok: false, reason: "The basket is empty." };
    if (!customerName || String(customerName).trim().length < 1) {
      return { ok: false, reason: "A customer name is required for the draft." };
    }
    if (!["pickup", "delivery"].includes(fulfillment)) {
      return { ok: false, reason: "Fulfillment must be pickup or delivery." };
    }
    if (fulfillment === "delivery" && String(address).trim().length < 8) {
      return { ok: false, reason: "Delivery needs an address of at least 8 characters." };
    }
    if (expectedVersion !== this.version) {
      return { ok: false, reason: `Basket changed since it was read (version ${this.version}, expected ${expectedVersion}). Read the state again.` };
    }
    const totalIdr = this.basketTotalIdr();
    if (expectedTotalIdr !== totalIdr) {
      return { ok: false, reason: `Total changed: basket is now ${formatIdr(totalIdr)}, not ${formatIdr(expectedTotalIdr ?? 0)}. Read the state again.` };
    }
    return {
      ok: true, lines: this.basketLines(), totalIdr,
      totalFormatted: formatIdr(totalIdr), customerName: String(customerName).trim(),
      fulfillment, address: fulfillment === "delivery" ? String(address).trim() : "",
      version: this.version,
    };
  }

  /** Create the demo draft. No payment, no real order, no way to cancel it here. */
  draftOrder(args = {}) {
    const check = this.checkDraftOrder(args);
    if (!check.ok) return check;
    this.draftCount += 1;
    const draft = {
      ok: true, demoData: true,
      draftId: `BP-DEMO-${String(this.draftCount).padStart(4, "0")}`,
      status: "draft-only-not-ordered",
      lines: check.lines, totalIdr: check.totalIdr, totalFormatted: check.totalFormatted,
      customerName: check.customerName, fulfillment: check.fulfillment, address: check.address,
      note: "Demo draft stored only in this page. Nothing was ordered or paid.",
    };
    this.latestDraft = draft;
    this.basket.clear();
    this.version += 1;
    return { ...draft, basketVersion: this.version };
  }
}
