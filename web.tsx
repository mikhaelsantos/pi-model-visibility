// The page side: the "Model list" section of a person's settings, and the filter on the model pickers.

import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { AutoAwesomeIcon, pageHold } from "@earendil-works/pi-roam/v1/web";
import { preferenceSection } from "@earendil-works/pi-roam/v1/web/preferences";
import { messages } from "./messages.ts";
import { FilterPickers } from "./pickers.tsx";
import { ExtendProviderPages } from "./provider-page.tsx";
import { ModelList } from "./settings.tsx";

export default defineFacet((_host, self) => {
	pageHold(self, FilterPickers);
	pageHold(self, ExtendProviderPages);
	preferenceSection(self, {
		name: "model-list",
		title: messages.message("title"),
		icon: AutoAwesomeIcon,
		component: ModelList,
	});
	self.contribute(Translations, messages.translations);
});
