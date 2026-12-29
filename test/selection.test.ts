import assert from "node:assert/strict";
import { it } from "node:test";
import { latestIds, SHOW_ALL, shownIds, toggled } from "../selection.ts";

const models = [
	"Claude Fable 5",
	"Claude Fable 5.2",
	"Claude Haiku 4.5 (latest)",
	"Claude Haiku 4.5",
	"Claude Opus 4.8",
	"Claude Opus 5",
	"Claude Opus 5.6",
	"Claude 3.7 Sonnet",
	"Claude Sonnet 5",
].map((name) => ({ model: name, name }));

it("latest keeps the newest of each family, the alias among equals", () => {
	assert.deepEqual([...latestIds(models)].sort(), [
		"Claude Fable 5.2",
		"Claude Haiku 4.5 (latest)",
		"Claude Opus 5.6",
		"Claude Sonnet 5",
	]);
});

it("a press turns one model, starting from what showed", () => {
	const rule = toggled(models, { latest: true, hidden: [] }, "Claude Opus 4.8");
	assert.equal(rule.latest, false);
	assert.equal(shownIds(models, rule).size, 5);
	assert.equal(shownIds(models, toggled(models, SHOW_ALL, "Claude Opus 5")).size, models.length - 1);
});

it("latest keeps an alias with no version beside the newest numbered one", () => {
	const mistral = [
		"Mistral Large (latest)",
		"Mistral Large 3",
		"Mistral Large 4",
		"Voxtral Small",
		"Voxtral Small (latest)",
	].map((name) => ({ model: name, name }));
	assert.deepEqual([...latestIds(mistral)].sort(), [
		"Mistral Large (latest)",
		"Mistral Large 4",
		"Voxtral Small (latest)",
	]);
});
