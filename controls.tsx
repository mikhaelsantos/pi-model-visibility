// The two controls both places draw: a model's checkbox, and a provider's shortcuts.

import { Button, Checkbox } from "@earendil-works/elanor-react";
import { CheckIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import { messages } from "./messages.ts";
import { type Rule, SHOW_ALL } from "./selection.ts";
import styles from "./web.module.css";

/** Whether a model is listed, and its press. */
export function ModelCheckbox({
	checked,
	onPress,
	label,
}: {
	readonly checked: boolean;
	readonly onPress: () => void;
	/** Its name where no `label` element gives it one. */
	readonly label?: string;
}) {
	return (
		<Checkbox.Root aria-label={label} checked={checked} onCheckedChange={onPress}>
			<Checkbox.Indicator>
				<CheckIcon />
			</Checkbox.Indicator>
		</Checkbox.Root>
	);
}

/** A provider's name, how many of its models are listed, and Latest, All and None. */
export function Shortcuts({
	name,
	shown,
	models,
	rule,
	onRule,
}: {
	readonly name: string;
	readonly shown: number;
	readonly models: readonly { readonly model: string }[];
	readonly rule: Rule;
	readonly onRule: (rule: Rule) => void;
}) {
	const { t } = useMessages(messages);
	return (
		<div className={styles.head}>
			<h3 className={styles.name}>
				{name} <span className={styles.count}>{t("count", shown, models.length)}</span>
			</h3>
			<Button
				aria-pressed={rule.latest}
				hierarchy={rule.latest ? "primary" : "secondary"}
				onClick={() => onRule({ latest: true, hidden: [] })}
			>
				{t("latest")}
			</Button>
			<Button hierarchy="secondary" onClick={() => onRule(SHOW_ALL)}>
				{t("all")}
			</Button>
			<Button hierarchy="secondary" onClick={() => onRule({ latest: false, hidden: models.map((m) => m.model) })}>
				{t("none")}
			</Button>
		</div>
	);
}
