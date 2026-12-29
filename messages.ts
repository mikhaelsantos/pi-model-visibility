// The plugin's texts: everything that reaches the page is a message.

import { modelVisibilityPlugin } from "./plugin.ts";

/** The plugin's messages, by key. */
export const messages = modelVisibilityPlugin.messages({
	en: {
		title: "Model list",
		hint: "Checked models appear in the model drop-down lists. The model in use always stays listed. Latest keeps the newest version of each model, also as new ones are released.",
		search: "Search models",
		latest: "Latest",
		all: "All",
		none: "None",
		count: (shown: number, total: number) => `${shown} of ${total}`,
		loading: "Loading…",
		unavailable: "The models are not available to you here.",
		noProviders: "No model providers yet.",
	},
});
