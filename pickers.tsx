// Filtering the built-in model pickers. Pi Roam has no filter hook for them, and a `replaces` component is not handed
// the built-in one, so this wraps the registry's entry of each picker in place: the built-in component still draws, with
// fewer models. The entries are put back when the page lets go of the plugin.

import { Components, useRegistry } from "@earendil-works/pi-roam/v1/web";
import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import { ModelChoices, ModelPicker } from "@earendil-works/pi-roam/v1/web/providers";
import { type ComponentType, createElement, useLayoutEffect, useMemo } from "react";
import { Rules } from "./preferences.ts";
import { SHOW_ALL, shownIds } from "./selection.ts";

type Choice = { readonly provider: string; readonly model: string } | null;
type Row = { readonly provider: string; readonly models: readonly { readonly model: string; readonly name: string }[] };
type PickerProps = { readonly models: readonly Row[] | undefined; readonly value: Choice };

/** `component` with the hidden models left out of its `models`; the chosen one always stays. */
function filtered(component: ComponentType<PickerProps>): ComponentType<PickerProps> {
	return function FilteredModels(props: PickerProps) {
		const [rules] = usePreference(Rules);
		const { models, value } = props;
		const shown = useMemo(
			() =>
				models?.flatMap((row) => {
					const ids = shownIds(row.models, rules[row.provider] ?? SHOW_ALL);
					const kept = row.models.filter(
						({ model }) => ids.has(model) || (value?.provider === row.provider && value.model === model),
					);
					return kept.length === 0 ? [] : [{ ...row, models: kept }];
				}),
			[models, value, rules],
		);
		return createElement(component, { ...props, models: shown });
	};
}

/** Mounted on every page: wraps the pickers' entries while it is. */
export function FilterPickers() {
	const components = useRegistry(Components);
	useLayoutEffect(() => {
		const undo = [ModelPicker.name, ModelChoices.name].flatMap((name) => {
			const entry = components?.get(name)?.value as { component: ComponentType<PickerProps> } | undefined;
			if (entry === undefined) return [];
			const builtIn = entry.component;
			entry.component = filtered(builtIn);
			return [
				() => {
					entry.component = builtIn;
				},
			];
		});
		return () => {
			for (const restore of undo) restore();
		};
	}, [components]);
	return null;
}
