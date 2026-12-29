// A signed-in provider's Settings page in a real page: it offers the checklist, and a press there takes.
import assert from "node:assert/strict";
import { it } from "node:test";
import type { ThingId } from "@earendil-works/pi-roam/v1";
import { ModelProvider } from "@earendil-works/pi-roam/v1/providers";
import { componentPage } from "@earendil-works/pi-roam/v1/testing/component";
import { AddThing } from "@earendil-works/pi-roam/v1/web";
import { waitFor } from "@testing-library/dom";

it("offers the checklist on a provider's Settings page", async () => {
	let thing: ThingId | undefined;
	const page = await componentPage({ as: "owner" });
	page.render(
		<AddThing
			kind={ModelProvider}
			onAdded={(added) => {
				if (added.kind === "thing") thing = added.thing;
			}}
			onClose={() => {}}
			workspace={page.pi}
		/>,
	);
	await page.user.click(await page.screen.findByText("Anthropic"));
	await page.user.click(await page.screen.findByText("Anthropic API key"));
	await page.loaded();
	await page.user.type(document.querySelector('input[type="password"]') as HTMLElement, "sk-test");
	await page.user.click(await page.screen.findByRole("button", { name: "Continue" }));
	await page.user.click(await page.screen.findByRole("button", { name: "Make" }));
	await waitFor(() => assert.ok(thing));
	page.show(thing as ThingId);
	// "Show models": pressed once the page holds all it shows.
	const opener = "button[data-providers-models-open], [data-providers-models-open] button";
	await waitFor(() => assert.ok(document.querySelector(opener)));
	await page.loaded();
	await page.user.click(document.querySelector(opener) as HTMLElement);
	const box = await page.screen.findByRole("checkbox", { name: "Claude Fable 5" });
	await page.user.click(box);
	await waitFor(() => assert.equal(box.ariaChecked, "false"));
	await page.user.click(page.screen.getByRole("button", { name: "None" }));
	await waitFor(() => assert.equal(page.screen.queryAllByRole("checkbox", { checked: true }).length, 0));
	// The built-in search redraws the rows: they get their checkboxes again.
	await page.user.type(page.screen.getByRole("searchbox"), "opus");
	await page.user.clear(page.screen.getByRole("searchbox"));
	await page.screen.findByRole("checkbox", { name: "Claude Fable 5" });
});
