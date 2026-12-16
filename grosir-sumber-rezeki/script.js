// Grosir Sumber Rezeki page. Buttons, form and assistant share App.page.
import { WholesaleStore, formatIdr } from "./wholesale.js";

const store = new WholesaleStore();

export class App {
  static page = {
    catalogIds: () => store.catalogIds(),
    getState: () => store.getState(),
    quoteBulkPrice: (args) => store.quoteBulkPrice(args),
  };

  static render() {
    const el = typeof document === "undefined" ? null : document.querySelector("#catalog");
    if (!el) return;
    const state = store.getState();
    el.innerHTML = state.catalog.map((item) => `
      <article class="card">
        <h3>${item.name}</h3>
        <p class="muted">per ${item.unit} · eceran acuan ${formatIdr(item.retailReferenceIdr)}</p>
        <ul>${item.tiers.map((t) => `<li>≥${t.minQty}: ${formatIdr(t.unitPriceIdr)}</li>`).join("")}</ul>
      </article>`).join("");
    const select = document.querySelector("#quote-item");
    select.innerHTML = state.catalog.map((i) => `<option value="${i.id}">${i.name}</option>`).join("");
  }

  static wireForms() {
    const form = typeof document === "undefined" ? null : document.querySelector("#quote-form");
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const quote = App.page.quoteBulkPrice({ lines: [{
        id: document.querySelector("#quote-item").value,
        quantity: Number(document.querySelector("#quote-qty").value),
      }]});
      document.querySelector("#quote-result").textContent = quote.ok
        ? `${quote.lines[0].name} × ${quote.lines[0].quantity}: ${quote.totalFormatted} (hemat ${formatIdr(quote.totalSavingVsRetailIdr)} dari eceran acuan). Penawaran demo saja.`
        : quote.reason;
    });
  }
}

if (typeof document !== "undefined" && document.querySelector("#catalog")) {
  App.render();
  App.wireForms();
}
