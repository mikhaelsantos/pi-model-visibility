// Which models a provider's rule shows. Pure functions, no imports, so `node --test` runs them as they are.

/** A provider's rule: `latest` shows each family's newest version; else every model but the `hidden` ones. */
export type Rule = { latest: boolean; hidden: string[] };

/** The rule of a provider never touched: everything shows, new models included. */
export const SHOW_ALL: Rule = { latest: false, hidden: [] };

type Model = { readonly model: string; readonly name: string };

/**
 * A model's family (its name without its version) and version: "Claude Opus 4.5 (latest)" is `claude opus`, [4, 5].
 * A name with no number is a family of its own.
 */
export function parseName(name: string): { readonly family: string; readonly version: readonly number[] } {
	const bare = name.toLowerCase().replace(/\((latest|\d{4}-?\d{2}-?\d{2}|\d{2}-\d{2})\)/g, "");
	const found = /\d+(\.\d+)*/.exec(bare);
	const family = (found === null ? bare : bare.replace(found[0], "")).replace(/\s+/g, " ").trim();
	return { family, version: found === null ? [] : found[0].split(".").map(Number) };
}

function compare(a: readonly number[], b: readonly number[]): number {
	for (let at = 0; at < Math.max(a.length, b.length); at++) {
		const difference = (a[at] ?? 0) - (b[at] ?? 0);
		if (difference !== 0) return difference;
	}
	return 0;
}

/**
 * The ids of each family's newest model (of two with one version, the "(latest)" alias), and of every "(latest)" alias
 * that names no version ("Mistral Large (latest)"): it is the newest whatever the numbered ones say.
 */
export function latestIds(models: readonly Model[]): ReadonlySet<string> {
	const aliases: string[] = [];
	const best = new Map<string, { readonly model: Model; readonly version: readonly number[] }>();
	for (const model of models) {
		const { family, version } = parseName(model.name);
		if (version.length === 0 && model.name.includes("(latest)")) aliases.push(model.model);
		const held = best.get(family);
		const order = held === undefined ? 1 : compare(version, held.version);
		if (order > 0 || (order === 0 && model.name.includes("(latest)"))) best.set(family, { model, version });
	}
	return new Set([...aliases, ...[...best.values()].map(({ model }) => model.model)]);
}

/** The ids `rule` shows of `models`. */
export function shownIds(models: readonly Model[], rule: Rule): ReadonlySet<string> {
	if (rule.latest) return latestIds(models);
	const hidden = new Set(rule.hidden);
	return new Set(models.map(({ model }) => model).filter((id) => !hidden.has(id)));
}

/** The rule after a checkbox press: what showed before, `id` turned, as a hand-picked list. */
export function toggled(models: readonly Model[], rule: Rule, id: string): Rule {
	const shown = new Set(shownIds(models, rule));
	if (!shown.delete(id)) shown.add(id);
	return { latest: false, hidden: models.map(({ model }) => model).filter((other) => !shown.has(other)) };
}
