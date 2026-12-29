#!/bin/sh
# The page tests, run from a copy whose node_modules lies beside it, not inside: with Pi Roam installed inside the
# plugin's folder, its test server refuses the plugin's import of `v1/server/preferences` as outside the plugin's root.
set -e
copy=$(mktemp -d)
trap 'rm -rf "$copy"' EXIT
mkdir "$copy/plugin"
cp -R ./*.ts ./*.tsx ./*.json ./*.css test "$copy/plugin"
ln -s "$PWD/node_modules" "$copy/node_modules"
cd "$copy/plugin"
git init -q
node --disable-warning=ExperimentalWarning --import @earendil-works/pi-roam/v1/testing/register --test --test-timeout=120000 --test-force-exit "test/*.test.tsx"
