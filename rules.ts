// The person's rules as a page changes them: shown ahead of the server, so quick presses build on each other.

import { useAction } from "@earendil-works/pi-roam/v1/web";
import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import { useState } from "react";
import { Rules } from "./preferences.ts";
import { type Rule, SHOW_ALL } from "./selection.ts";

/** Each provider's rule (`ruleOf`), its change (`save`), and the last refused save. */
export function useRules() {
	const [rules, set] = usePreference(Rules);
	const [draft, setDraft] = useState<Record<string, Rule>>();
	const action = useAction();
	const current = draft ?? rules;
	const save = async (provider: string, rule: Rule) => {
		const next = { ...current, [provider]: rule };
		setDraft(next);
		await action.overlap((ctx) => set(next, ctx));
		// The last save settled: show what is stored again (a refused one with it).
		setDraft((now) => (now === next ? undefined : now));
	};
	return { ruleOf: (provider: string) => current[provider] ?? SHOW_ALL, save, error: action.error };
}
