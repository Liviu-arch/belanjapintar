// Registers Grosir Sumber Rezeki's read operations with the agent runtime.
// Only names in agent-manifest.json "actions.agentTools" become website_* tools.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getWholesaleState());
    actions.register(SiteActions.quoteBulkPrice());
  }

  static getWholesaleState() {
    return {
      name: "get_wholesale_state",
      description: "Read the demo wholesale catalog with bulk price tiers and shop facts. Call it before answering about items or prices, and again in each turn that needs it. All data is fictional demo data.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static quoteBulkPrice() {
    return {
      name: "quote_bulk_price",
      description: "Quote bulk prices for exact items and quantities at the best tier each quantity reaches, with savings against the demo retail reference. Read-only: nothing is ordered or reserved. Use item ids from website_get_wholesale_state.",
      effect: "read",
      inputSchema: {
        type: "object", additionalProperties: false, required: ["lines"],
        properties: {
          lines: {
            type: "array", minItems: 1,
            items: {
              type: "object", additionalProperties: false, required: ["id", "quantity"],
              properties: {
                id: { type: "string", enum: App.page.catalogIds() },
                quantity: { type: "integer", minimum: 1, maximum: 1000 },
              },
            },
            description: "Bulk lines to quote, with item ids from website_get_wholesale_state.",
          },
        },
      },
      execute: (args) => App.page.quoteBulkPrice(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
