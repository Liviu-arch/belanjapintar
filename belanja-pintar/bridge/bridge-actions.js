// The read BelanjaPintar shares with other agent sites, through its action
// bridge. When another site's assistant calls this network, the bridge loads
// this module in a hidden frame on this site's origin, which has no page and
// no visitor basket. Only the names in the manifest's "actions.agentTools"
// reach a partner's agents.
import { MarketStore } from "../market.js";

class BridgeActions {
  /**
   * Sites allowed to call the shared read, as exact origins with the port.
   * The demo catalog is public page data, but the owner has not confirmed
   * sharing it with every site, so this stays exact: the hosted wholesale
   * partner only.
   */
  static CALLERS = ["https://grosir-sumber-rezeki.netlify.app"];

  static registerActions(actions) {
    actions.register(BridgeActions.getMarketState());
  }

  static getMarketState() {
    return {
      // Same name and input as the page's own action, so the network's
      // instructions fit both. It returns public facts only, never a basket.
      name: "get_market_state",
      description: "Read the demo stalls, catalog with prices, dietary tags and allergens, meal list, and the wholesale partner link. Changes nothing. Call it before answering about items or prices. All data is fictional demo data; there is no visitor basket here.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => new MarketStore().publicState(),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
