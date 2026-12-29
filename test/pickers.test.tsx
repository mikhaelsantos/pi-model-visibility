// The checklist and the built-in model picker in a real page: what is checked is what the picker lists.
import assert from "node:assert/strict";
import { it } from "node:test";
import { componentPage } from "@earendil-works/pi-roam/v1/testing/component";
import { ModelPicker } from "@earendil-works/pi-roam/v1/web/providers";
import { waitFor } from "@testing-library/dom";
import { type ComponentProps, useEffect, useState } from "react";
import { Checklist } from "../settings.tsx";

const PROVIDER = "p" as ComponentProps<typeof Checklist>["rows"][number]["provider"];

const rows = [
	{
		provider: PROVIDER,
		name: "Anthropic",
		providerName: "Anthropic",
		models: ["Claude Opus 4.8", "Claude Opus 5.6"].map((name) => ({ model: name, name })),
	},
] as unknown as ComponentProps<typeof Checklist>["rows"];

/** The picker drawn after the page's first commit, as the app's are: theirs arrive with their data. */
function Picker() {
	const [loaded, setLoaded] = useState(false);
	useEffect(() => setLoaded(true), []);
	return loaded ? <ModelPicker models={rows} onChange={() => {}} value={null} /> : null;
}

it("unchecking and Latest change what the built-in picker lists", async () => {
	const page = await componentPage({ as: "owner" });
	page.render(
		<>
			<Checklist rows={rows} />
			<Picker />
		</>,
	);
	await page.loaded();
	const listed = async () => {
		await page.loaded();
		await page.user.click(page.screen.getAllByRole("combobox")[0] as HTMLElement);
		const options = await page.screen.findAllByRole("option");
		const names = options.map((option) => option.textContent ?? "");
		await page.user.keyboard("{Escape}");
		await waitFor(() => assert.equal(page.screen.queryAllByRole("option").length, 0));
		return names.join("|");
	};
	assert.match(await listed(), /4\.8.*5\.6/, "everything shows at first");

	await page.user.click(page.screen.getByRole("checkbox", { name: "Claude Opus 5.6" }));
	await page.screen.findByText("1 of 2");
	// The checklist shows a press at once; the picker once the server has published the saved rules.
	await waitFor(async () => assert.doesNotMatch(await listed(), /5\.6/, "the unchecked model is left out"));

	await page.user.click(page.screen.getByRole("button", { name: "Latest" }));
	await waitFor(() => assert.equal(page.screen.getByRole("button", { name: "Latest" }).ariaPressed, "true"));
	await waitFor(async () => {
		const latest = await listed();
		assert.match(latest, /5\.6/);
		assert.doesNotMatch(latest, /4\.8/, "only the newest");
	});
});
