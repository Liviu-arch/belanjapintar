// BelanjaPintar page. The buttons, the forms and the assistant all call the
// same App.page methods, which wrap one MarketStore (market.js).
import { MarketStore, formatIdr } from "./market.js";

const store = new MarketStore();

/**
 * The page object shared by the manual UI and the agent actions.
 * Every method returns plain JSON data; refusals are {ok: false, reason}.
 */
export class App {
  static page = {
    catalogIds: () => store.catalogIds(),
    mealIds: () => store.mealIds(),
    getState: () => store.getState(),
    addToBasket: (id, quantity) => { const r = store.addToBasket(id, quantity); App.render(); return r; },
    setBasketQuantities: (lines) => { const r = store.setBasketQuantities(lines); App.render(); return r; },
    planMealBasket: (args) => store.planMealBasket(args),
    suggestSubstitutes: (args) => store.suggestSubstitutes(args),
    checkDietary: (args) => store.checkDietary(args),
    checkDraftOrder: (args) => store.checkDraftOrder(args),
    draftOrder: (args) => { const r = store.draftOrder(args); App.render(); return r; },
  };

  static el(id) { return typeof document === "undefined" ? null : document.querySelector(id); }

  static render() {
    const catalogEl = App.el("#catalog");
    if (!catalogEl) return; // Node tests / bridge frame: no page to paint.
    const state = store.getState();
    catalogEl.innerHTML = state.catalog.map((item) => `
      <article class="card">
        <h3>${item.name}</h3>
        <p class="muted">${item.stall} · ${item.unit}</p>
        <p class="price">${formatIdr(item.priceIdr)}</p>
        <p class="tags">${item.dietary.join(" · ")}${item.allergens.length ? ` · allergen: ${item.allergens.join(", ")}` : ""}</p>
        <button type="button" data-add="${item.id}">+ Keranjang</button>
      </article>`).join("");
    catalogEl.querySelectorAll("[data-add]").forEach((btn) =>
      btn.addEventListener("click", () => App.page.addToBasket(btn.dataset.add, 1)));

    const basketEl = App.el("#basket-lines");
    basketEl.innerHTML = state.basket.lines.length
      ? state.basket.lines.map((l) => `
        <li>${l.name} × ${l.quantity} — ${formatIdr(l.lineTotalIdr)}
          <button type="button" data-dec="${l.id}" aria-label="Kurangi ${l.name}">−</button>
          <button type="button" data-inc="${l.id}" aria-label="Tambah ${l.name}">+</button>
        </li>`).join("")
      : "<li class=\"muted\">Keranjang kosong.</li>";
    basketEl.querySelectorAll("[data-inc]").forEach((btn) =>
      btn.addEventListener("click", () => App.page.addToBasket(btn.dataset.inc, 1)));
    basketEl.querySelectorAll("[data-dec]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const line = store.getState().basket.lines.find((l) => l.id === btn.dataset.dec);
        if (line) App.page.setBasketQuantities([{ id: line.id, quantity: line.quantity - 1 }]);
      }));
    App.el("#basket-total").textContent = `Total demo: ${state.basket.totalFormatted}`;
    const draftEl = App.el("#draft-result");
    if (state.latestDraft) {
      draftEl.textContent = `Draft ${state.latestDraft.draftId}: ${state.latestDraft.totalFormatted} untuk ${state.latestDraft.customerName} (${state.latestDraft.fulfillment}). Demo saja — tidak ada pesanan atau pembayaran nyata.`;
    }
  }

  static wireForms() {
    const mealSelect = App.el("#meal-select");
    if (!mealSelect) return;
    mealSelect.innerHTML = store.getState().meals
      .map((m) => `<option value="${m.id}">${m.name} (dasar ${m.baseServings} orang)</option>`).join("");
    App.el("#plan-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const plan = App.page.planMealBasket({
        mealId: mealSelect.value,
        servings: Number(App.el("#plan-servings").value),
        budgetIdr: App.el("#plan-budget").value ? Number(App.el("#plan-budget").value) : null,
        avoidAllergens: [...document.querySelectorAll("input[name=allergen]:checked")].map((i) => i.value),
      });
      App.el("#plan-result").textContent = plan.ok
        ? `${plan.meal.name} untuk ${plan.servings} orang: ${plan.totalFormatted}` +
          (plan.withinBudget === false ? ` — lewat anggaran ${formatIdr(plan.overBudgetByIdr)}.` : ".") +
          (plan.dietaryFlags.length ? ` Peringatan: ${plan.dietaryFlags.map((f) => `${f.name} ${f.issue}`).join("; ")}.` : "") +
          (plan.cheaperSubstitutes.length ? ` Pengganti lebih murah: ${plan.cheaperSubstitutes.map((s) => `${s.name} hemat ${formatIdr(s.savingTotalIdr)}`).join("; ")}.` : "")
        : plan.reason;
      App.lastPlan = plan.ok ? plan : null;
      App.el("#apply-plan").disabled = !plan.ok;
    });
    App.el("#apply-plan").addEventListener("click", () => {
      if (!App.lastPlan) return;
      App.page.setBasketQuantities(App.lastPlan.lines.map((l) => ({ id: l.id, quantity: l.quantity })));
    });
    App.el("#draft-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const state = store.getState();
      const result = App.page.draftOrder({
        customerName: App.el("#draft-name").value,
        fulfillment: App.el("#draft-fulfillment").value,
        address: App.el("#draft-address").value,
        expectedVersion: state.basket.version,
        expectedTotalIdr: state.basket.totalIdr,
      });
      if (!result.ok) App.el("#draft-result").textContent = result.reason;
    });
  }
}

if (typeof document !== "undefined" && document.querySelector("#catalog")) {
  App.wireForms();
  App.render();
}
