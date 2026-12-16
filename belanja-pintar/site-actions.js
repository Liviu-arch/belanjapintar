// Registers BelanjaPintar's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the
// names in "actions.agentTools" become model tools, called website_<name>.
// Each action wraps the same App.page method the page's buttons and forms
// call, so the assistant and the manual UI share one set of rules.
import { App } from "./script.js";

const dietaryProp = {
  type: "array",
  items: { type: "string", enum: ["vegan", "vegetarian", "halal", "gluten-free"] },
  description: "Dietary tags every item must satisfy, only if the visitor asked for them.",
};
const allergenProp = {
  type: "array",
  items: { type: "string", enum: ["egg", "milk", "peanut", "soy", "fish", "shellfish", "gluten"] },
  description: "Allergens the visitor must avoid, only if they named them.",
};

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getMarketState());
    actions.register(SiteActions.planMealBasket());
    actions.register(SiteActions.suggestSubstitutes());
    actions.register(SiteActions.checkDietary());
    actions.register(SiteActions.addToBasket());
    actions.register(SiteActions.setBasketQuantities());
    actions.register(SiteActions.draftOrder());
  }

  static getMarketState() {
    return {
      name: "get_market_state",
      description: "Read the demo stalls, catalog with prices, dietary tags and allergens, meal list, the visitor's current basket with its version and total, the latest draft, and the wholesale partner link. Call it before answering about items, prices or the basket, and again in each turn that needs it: the visitor can also use the page. All data is fictional demo data.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static planMealBasket() {
    return {
      name: "plan_meal_basket",
      description: "Price a meal's shopping list for a number of servings, check it against an optional budget in IDR and dietary/allergen needs, and list cheaper substitutes. Read-only: it does not change the basket. Use a meal id from website_get_market_state. Ask the visitor for servings, and budget or dietary needs only if they have not given them.",
      effect: "read",
      inputSchema: {
        type: "object", additionalProperties: false,
        required: ["mealId", "servings"],
        properties: {
          mealId: { type: "string", enum: App.page.mealIds(), description: "Meal id from website_get_market_state." },
          servings: { type: "integer", minimum: 1, maximum: 50, description: "How many people eat." },
          budgetIdr: { type: "integer", minimum: 0, description: "Optional budget in Indonesian rupiah." },
          dietary: dietaryProp,
          avoidAllergens: allergenProp,
        },
      },
      execute: (args) => App.page.planMealBasket(args),
    };
  }

  static suggestSubstitutes() {
    return {
      name: "suggest_substitutes",
      description: "List cheaper same-category substitutes, with the saving, for one item id or for every line in the current basket when no id is given. Read-only. Respect the visitor's dietary and allergen needs when they gave them.",
      effect: "read",
      inputSchema: {
        type: "object", additionalProperties: false,
        properties: {
          id: { type: "string", enum: App.page.catalogIds(), description: "Optional item id; omit to check the whole basket." },
          dietary: dietaryProp,
          avoidAllergens: allergenProp,
        },
      },
      execute: (args) => App.page.suggestSubstitutes(args),
    };
  }

  static checkDietary() {
    return {
      name: "check_dietary",
      description: "Check items (or the current basket when itemIds is omitted) against dietary tags and allergens to avoid, using the demo labels. Read-only. Report every flag; never promise an item is safe to eat.",
      effect: "read",
      inputSchema: {
        type: "object", additionalProperties: false,
        properties: {
          itemIds: { type: "array", items: { type: "string", enum: App.page.catalogIds() }, description: "Optional item ids; omit to check the basket." },
          dietary: dietaryProp,
          avoidAllergens: allergenProp,
        },
      },
      execute: (args) => App.page.checkDietary(args),
    };
  }

  static addToBasket() {
    return {
      name: "add_to_basket",
      description: "Add a quantity of one catalog item to the visible basket, keeping existing items. Call it only when the visitor asks, with an id from website_get_market_state. Returns the updated basket with its new version, or ok false with a reason. Does not draft an order.",
      effect: "write",
      inputSchema: {
        type: "object", additionalProperties: false,
        required: ["id", "quantity"],
        properties: {
          id: { type: "string", enum: App.page.catalogIds(), description: "Item id from website_get_market_state." },
          quantity: { type: "integer", minimum: 1, maximum: 100, description: "How many units to add." },
        },
      },
      execute: (args) => App.page.addToBasket(args.id, args.quantity),
    };
  }

  static setBasketQuantities() {
    return {
      name: "set_basket_quantities",
      description: "Set exact quantities for the listed basket items; quantity 0 removes an item. Call it only when the visitor asks, for example to apply a meal plan or swap in a substitute. Every line is checked before any change. Returns the updated basket with its new version.",
      effect: "write",
      inputSchema: {
        type: "object", additionalProperties: false,
        required: ["lines"],
        properties: {
          lines: {
            type: "array", minItems: 1,
            items: {
              type: "object", additionalProperties: false, required: ["id", "quantity"],
              properties: {
                id: { type: "string", enum: App.page.catalogIds() },
                quantity: { type: "integer", minimum: 0, maximum: 100 },
              },
            },
            description: "Lines to set, with item ids from website_get_market_state.",
          },
        },
      },
      execute: (args) => App.page.setBasketQuantities(args.lines),
    };
  }

  static draftOrder() {
    return {
      name: "draft_order",
      description: "Create a demo order draft for the current basket. First ask for the customer name and pickup or delivery (plus an address for delivery). In the turn you call it, first call website_get_market_state and wait for its result: this needs the basket's current version and totalIdr as expectedVersion and expectedTotalIdr. The browser asks the visitor to confirm. No payment is taken and nothing is really ordered; the draft cannot be cancelled here.",
      effect: "irreversible",
      inputSchema: {
        type: "object", additionalProperties: false,
        required: ["customerName", "fulfillment", "expectedVersion", "expectedTotalIdr"],
        properties: {
          customerName: { type: "string", minLength: 1, maxLength: 80, description: "The name the visitor gave." },
          fulfillment: { type: "string", enum: ["pickup", "delivery"], description: "Pickup at the market or delivery." },
          address: { type: "string", maxLength: 300, description: "Delivery address; required for delivery, omit for pickup." },
          expectedVersion: { type: "integer", minimum: 0, description: "Basket version from website_get_market_state in this turn." },
          expectedTotalIdr: { type: "integer", minimum: 0, description: "Basket totalIdr from website_get_market_state in this turn." },
        },
      },
      execute: (args) => App.page.draftOrder(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
