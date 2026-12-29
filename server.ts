// The server side: the rules are a preference the person keeps, served to their pages.

import { defineFacet } from "@earendil-works/pi-roam/v1";
import { Preferences } from "@earendil-works/pi-roam/v1/server/preferences";
import { Rules } from "./preferences.ts";

export default defineFacet((_host, self) => {
	self.contribute(Preferences, [Rules]);
});
