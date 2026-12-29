// The person's choice: a rule per model provider, by the provider's id. A provider with none shows every model.

import { arr, bool, map, obj, str } from "@earendil-works/pi-roam/v1";
import { modelVisibilityPlugin } from "./plugin.ts";
import type { Rule } from "./selection.ts";

/** The rules (`santos.model-visibility.rules`). */
export const Rules = modelVisibilityPlugin.preference<Record<string, Rule>>("rules", {
	version: 1,
	schema: map(obj({ latest: bool(), hidden: arr(str()) })),
	default: {},
});
