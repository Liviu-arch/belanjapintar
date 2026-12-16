// Grosir Sumber Rezeki demo wholesale data and bulk-quote rules.
// Fictional demo data: no real stock, order, payment or delivery exists.
// This site is the partner agent network BelanjaPintar calls for bulk quotes.

export const WHOLESALE_CATALOG = [
  { id: "beras-karung-25kg", name: "Beras medium karung 25 kg", unit: "karung 25 kg", retailReferenceIdr: 340000,
    tiers: [{ minQty: 1, unitPriceIdr: 315000 }, { minQty: 5, unitPriceIdr: 298000 }, { minQty: 20, unitPriceIdr: 282000 }] },
  { id: "minyak-karton-12l", name: "Minyak goreng karton 12 x 1 L", unit: "karton", retailReferenceIdr: 252000,
    tiers: [{ minQty: 1, unitPriceIdr: 228000 }, { minQty: 5, unitPriceIdr: 214000 }, { minQty: 20, unitPriceIdr: 199000 }] },
  { id: "telur-peti-15kg", name: "Telur ayam peti 15 kg", unit: "peti 15 kg", retailReferenceIdr: 435000,
    tiers: [{ minQty: 1, unitPriceIdr: 398000 }, { minQty: 5, unitPriceIdr: 379000 }, { minQty: 10, unitPriceIdr: 361000 }] },
  { id: "ayam-beku-10kg", name: "Ayam beku 10 kg", unit: "karton 10 kg", retailReferenceIdr: 420000,
    tiers: [{ minQty: 1, unitPriceIdr: 385000 }, { minQty: 5, unitPriceIdr: 364000 }, { minQty: 10, unitPriceIdr: 345000 }] },
  { id: "gula-karung-50kg", name: "Gula pasir karung 50 kg", unit: "karung 50 kg", retailReferenceIdr: 875000,
    tiers: [{ minQty: 1, unitPriceIdr: 810000 }, { minQty: 5, unitPriceIdr: 778000 }, { minQty: 10, unitPriceIdr: 745000 }] },
  { id: "tepung-karung-25kg", name: "Tepung terigu karung 25 kg", unit: "karung 25 kg", retailReferenceIdr: 300000,
    tiers: [{ minQty: 1, unitPriceIdr: 272000 }, { minQty: 5, unitPriceIdr: 255000 }, { minQty: 20, unitPriceIdr: 238000 }] },
];

const byId = new Map(WHOLESALE_CATALOG.map((i) => [i.id, i]));
export const formatIdr = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");

export class WholesaleStore {
  catalogIds() { return WHOLESALE_CATALOG.map((i) => i.id); }

  getState() {
    return {
      demoData: true,
      note: "Fictional demo wholesale catalog and prices. Quotes only; no real order, payment, credit or delivery exists.",
      currency: "IDR",
      shop: { name: "Grosir Sumber Rezeki (demo)", hours: "06.00-17.00 WIB (demo)", pageUrl: "https://grosir-sumber-rezeki.netlify.app/" },
      catalog: WHOLESALE_CATALOG,
    };
  }

  /** Price bulk lines at the best tier each quantity reaches. Read-only. */
  quoteBulkPrice({ lines } = {}) {
    if (!Array.isArray(lines) || lines.length === 0) {
      return { ok: false, reason: "Give at least one line with id and quantity." };
    }
    const quoted = [];
    for (const line of lines) {
      const item = byId.get(line?.id);
      if (!item) return { ok: false, reason: `Unknown item id: ${line?.id}. Known ids: ${this.catalogIds().join(", ")}` };
      if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 1000) {
        return { ok: false, reason: `Quantity for ${line.id} must be a whole number from 1 to 1000.` };
      }
      const tier = [...item.tiers].reverse().find((t) => line.quantity >= t.minQty);
      const nextTier = item.tiers.find((t) => t.minQty > line.quantity) ?? null;
      quoted.push({
        id: item.id, name: item.name, unit: item.unit, quantity: line.quantity,
        tierMinQty: tier.minQty, unitPriceIdr: tier.unitPriceIdr,
        lineTotalIdr: tier.unitPriceIdr * line.quantity,
        retailReferenceIdr: item.retailReferenceIdr,
        savingVsRetailIdr: (item.retailReferenceIdr - tier.unitPriceIdr) * line.quantity,
        nextTier: nextTier ? { minQty: nextTier.minQty, unitPriceIdr: nextTier.unitPriceIdr } : null,
      });
    }
    const totalIdr = quoted.reduce((s, l) => s + l.lineTotalIdr, 0);
    return {
      ok: true, demoData: true, lines: quoted, totalIdr,
      totalFormatted: formatIdr(totalIdr),
      totalSavingVsRetailIdr: quoted.reduce((s, l) => s + l.savingVsRetailIdr, 0),
      note: "Demo quote only. Nothing was ordered or reserved.",
    };
  }
}
