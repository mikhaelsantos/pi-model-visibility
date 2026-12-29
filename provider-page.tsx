// Checkboxes in the model list of a model provider's own Settings page. Pi Roam offers no way to add to that list, so
// this wraps each model provider kind's Settings part in the page's registry, as `pickers.tsx` wraps the pickers, and
// puts a checkbox into each of the built-in rows, with the shortcuts over them. It finds those rows by their
// `data-providers-model` attribute.

import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import type { ProviderId } from "@earendil-works/pi-roam/v1/providers";
import { ErrorLine, useRegistry } from "@earendil-works/pi-roam/v1/web";
import { ThingPages } from "@earendil-works/pi-roam/v1/web/kit";
import { useSessionModels } from "@earendil-works/pi-roam/v1/web/providers";
import { type ComponentType, createElement, useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ModelCheckbox, Shortcuts } from "./controls.tsx";
import { useRules } from "./rules.ts";
import { shownIds, toggled } from "./selection.ts";
import styles from "./web.module.css";

/** What a kind's Settings part is drawn with, as far as this reads it. */
type SettingsProps = { readonly workspace: WorkspaceId; readonly thing: ProviderId };

/** A kind's page entry: its `settings` is the drawn component, holding the thing itself. */
type Entry = { readonly kind: string; settings?: ComponentType<SettingsProps> };

/** Whether `kind` is a model provider's: the providers plugin's kinds, and Radius's models. */
function isProvider(kind: string): boolean {
	return kind.startsWith("pi.providers.") || kind === "pi.radius.models";
}

/** Where this draws into the built-in list: an element of its own in each row, and one over the rows. */
type Places = {
	readonly head: HTMLElement | undefined;
	readonly rows: readonly { readonly model: string; readonly host: HTMLElement }[];
};

const NOWHERE: Places = { head: undefined, rows: [] };
const HOST = "data-model-visibility-host";

/** The element of this plugin's own at the start of `parent`, made once. */
function hostIn(parent: Element, tag: "div" | "span", kind: "head" | "row"): HTMLElement {
	const found = parent.querySelector<HTMLElement>(`:scope > [${HOST}]`);
	if (found !== null) return found;
	const host = document.createElement(tag);
	host.setAttribute(HOST, kind);
	host.className = (kind === "head" ? styles.listHead : styles.rowBox) ?? "";
	parent.prepend(host);
	return host;
}

/** The places in the built-in list as it is drawn now: on the page, or in its sheet (a reader without Configure). */
function usePlaces(): Places {
	const [places, setPlaces] = useState(NOWHERE);
	useEffect(() => {
		const find = () => {
			const rows = [...document.querySelectorAll<HTMLElement>("[data-providers-model]")].flatMap((row) => {
				const item = row.parentElement;
				const model = row.dataset.providersModel;
				return item === null || model === undefined ? [] : [{ model, host: hostIn(item, "span", "row") }];
			});
			const list = document.querySelector("[data-providers-model]")?.closest("ul")?.parentElement;
			const head = list === null || list === undefined ? undefined : hostIn(list, "div", "head");
			// The same places keep the same state, so drawing into them doesn't start another round.
			setPlaces((now) =>
				now.head === head && now.rows.length === rows.length && now.rows.every((r, i) => r.host === rows[i]?.host)
					? now
					: { head, rows },
			);
		};
		find();
		const observer = new MutationObserver(find);
		observer.observe(document.body, { childList: true, subtree: true });
		return () => {
			observer.disconnect();
			for (const host of document.querySelectorAll(`[${HOST}]`)) host.remove();
		};
	}, []);
	return places;
}

/** The checkboxes and shortcuts of provider `thing`, drawn into the built-in list; nothing until its models are known. */
function ListControls({ workspace, thing }: SettingsProps) {
	const offered = useSessionModels(workspace, "new");
	const { ruleOf, save, error } = useRules();
	const places = usePlaces();
	const row = offered.kind === "ready" ? offered.rows.find(({ provider }) => provider === thing) : undefined;
	if (row === undefined) return null;
	const rule = ruleOf(thing);
	const shown = shownIds(row.models, rule);
	return (
		<>
			{places.head === undefined
				? null
				: createPortal(
						<>
							<Shortcuts
								models={row.models}
								name={row.name}
								onRule={(next) => save(thing, next)}
								rule={rule}
								shown={shown.size}
							/>
							<ErrorLine text={error} />
						</>,
						places.head,
					)}
			{places.rows.map(({ model, host }) => {
				const info = row.models.find((each) => each.model === model);
				return info === undefined
					? null
					: createPortal(
							<ModelCheckbox
								checked={shown.has(model)}
								label={info.name}
								onPress={() => save(thing, toggled(row.models, rule, model))}
							/>,
							host,
							model,
						);
			})}
		</>
	);
}

/** The provider's own Settings part, with the controls drawn into its model list. */
function withControls(builtIn: ComponentType<SettingsProps>): ComponentType<SettingsProps> {
	return function ProviderSettings(props: SettingsProps) {
		return (
			<>
				{createElement(builtIn, props)}
				<ListControls thing={props.thing} workspace={props.workspace} />
			</>
		);
	};
}

/** Mounted on every page: wraps the model provider kinds' Settings parts while it is. */
export function ExtendProviderPages() {
	const pages = useRegistry(ThingPages);
	useLayoutEffect(() => {
		const undo: (() => void)[] = [];
		for (const { value } of pages?.values() ?? []) {
			const entry = value as Entry;
			const builtIn = entry.settings;
			if (builtIn === undefined || !isProvider(entry.kind)) continue;
			entry.settings = withControls(builtIn);
			undo.push(() => {
				entry.settings = builtIn;
			});
		}
		return () => {
			for (const restore of undo) restore();
		};
	}, [pages]);
	return null;
}
