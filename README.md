# Model visibility

A Pi Roam plugin that chooses which models appear in the model drop-down lists.

Open your settings, then **Model list**. Each provider has a checkbox per model and three shortcuts:

- **Latest**: the newest version of each model (Opus, Sonnet, Haiku, ...), following new releases. An alias with no version
  ("Mistral Large (latest)") is kept too.
- **All**: every model, including ones released later.
- **None**: nothing but the model in use.

On a model provider's Settings page, **Show models** has the same checkboxes in its rows, with the shortcuts above.

The choice is per person. It applies to the model picker and the command menu's "Change model…". It does not restrict
what agents or `@` mentions can use.

## Install

```sh
pi-roam plugin install <git URL or folder>
```

## How it works

Pi Roam has no hook for filtering its pickers, so the plugin wraps the built-in `ModelPicker` and `ModelChoices`
components in the page's component registry (`pickers.tsx`), and each model provider kind's Settings part, putting checkboxes into its rows (`provider-page.tsx`). This relies on internals: after a Pi Roam update, run
`npm run test:page`.

## Develop

```sh
npm install --ignore-scripts
npm run check
npm test
npm run test:page   # needs Chrome or Chromium
```
