// The "Model list" section of a person's settings: per provider, a checkbox per model and the shortcuts.

import { Input, Stack, Text } from "@earendil-works/elanor-react";
import { PI_WORKSPACE, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import type { ProviderRows } from "@earendil-works/pi-roam/v1/providers";
import { ErrorLine, useMessages, useWorkspace } from "@earendil-works/pi-roam/v1/web";
import { useSessionModels } from "@earendil-works/pi-roam/v1/web/providers";
import { useState } from "react";
import { ModelCheckbox, Shortcuts } from "./controls.tsx";
import { messages } from "./messages.ts";
import { useRules } from "./rules.ts";
import { shownIds, toggled } from "./selection.ts";
import styles from "./web.module.css";

const INFO = ["info"] as const;
const BY_NAME = new Intl.Collator(undefined, { numeric: true });

/** The section: waits for the Pi's workspace, whose new sessions' providers it lists. */
export function ModelList() {
	const held = useWorkspace(PI_WORKSPACE, INFO);
	const { t } = useMessages(messages);
	const info = held.kind === "ready" ? held.held.data.info : undefined;
	if (info?.present === true) return <Providers workspace={info.workspace} />;
	return <Text>{held.kind === "loading" ? t("loading") : t("unavailable")}</Text>;
}

function Providers({ workspace }: { readonly workspace: WorkspaceId }) {
	const offered = useSessionModels(workspace, "new");
	const { t } = useMessages(messages);
	if (offered.kind === "loading") return <Text>{t("loading")}</Text>;
	if (offered.kind !== "ready") return <Text>{t("unavailable")}</Text>;
	return <Checklist rows={offered.rows} />;
}

/** Each provider's shortcuts and checkboxes. */
export function Checklist({ rows }: { readonly rows: readonly ProviderRows[] }) {
	const { ruleOf, save, error } = useRules();
	const [query, setQuery] = useState("");
	const { t } = useMessages(messages);
	const words = query.trim().toLowerCase();
	return (
		<Stack gap="medium">
			<Text>{t("hint")}</Text>
			<Input
				aria-label={t("search")}
				onChange={(event) => setQuery(event.target.value)}
				placeholder={t("search")}
				type="text"
				value={query}
			/>
			<ErrorLine text={error} />
			{rows.length === 0 ? <Text>{t("noProviders")}</Text> : null}
			{rows.map(({ provider, name, models }) => {
				const rule = ruleOf(provider);
				const shown = shownIds(models, rule);
				return (
					<section className={styles.provider} data-model-visibility={provider} key={provider}>
						<Shortcuts
							models={models}
							name={name}
							onRule={(next) => save(provider, next)}
							rule={rule}
							shown={shown.size}
						/>
						{models
							.filter((info) => `${info.name} ${info.model}`.toLowerCase().includes(words))
							.toSorted((a, b) => BY_NAME.compare(a.name, b.name))
							.map((info) => (
								// biome-ignore lint/a11y/noLabelWithoutControl: the checkbox inside is the control.
								<label className={styles.model} key={info.model}>
									<ModelCheckbox
										checked={shown.has(info.model)}
										onPress={() => save(provider, toggled(models, rule, info.model))}
									/>
									{info.name}
								</label>
							))}
					</section>
				);
			})}
		</Stack>
	);
}
