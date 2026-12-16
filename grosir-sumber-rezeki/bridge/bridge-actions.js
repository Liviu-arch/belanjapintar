// The reads Grosir Sumber Rezeki shares with other agent sites, through its
// action bridge. A partner's agent calls them from the partner's page; each
// runs here, in a hidden frame on this site's origin, with no page and no
// visitor state. Only names in "actions.agentTools" reach a partner's agents.
import { WholesaleStore } from "../wholesale.js";

class BridgeActions {
  /**
   * Sites allowed to call these reads, as exact origins with the port.
   * The hosted BelanjaPintar demo only; the owner has not confirmed
   * sharing with every site.
   */
  static CALLERS = ["https://belanja-pintar.netlify.app"];

  static registerActions(actions) {
    actions.register(BridgeActions.getWholesaleState());
    actions.register(BridgeActions.quoteBulkPrice());
  }

  static getWholesaleState() {
    return {
      name: "get_wholesale_state",
      description: "Read the demo wholesale catalog with bulk price tiers and shop facts. Changes nothing. Call it before answering about items or prices. All data is fictional demo data.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => new WholesaleStore().getState(),
    };
  }

  static quoteBulkPrice() {
    const store = new WholesaleStore();
    return {
      name: "quote_bulk_price",
      description: "Quote bulk prices for exact items and quantities at the best tier each quantity reaches, with savings against the demo retail reference. Read-only: nothing is ordered or reserved. Use item ids from website_get_wholesale_state.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object", additionalProperties: false, required: ["lines"],
        properties: {
          lines: {
            type: "array", minItems: 1,
            items: {
              type: "object", additionalProperties: false, required: ["id", "quantity"],
              properties: {
                id: { type: "string", enum: store.catalogIds() },
                quantity: { type: "integer", minimum: 1, maximum: 1000 },
              },
            },
            description: "Bulk lines to quote, with item ids from website_get_wholesale_state.",
          },
        },
      },
      execute: (args) => new WholesaleStore().quoteBulkPrice(args),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
