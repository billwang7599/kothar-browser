# Kothar Browser

The Browser extension for [Kothar](https://github.com/billwang7599/kothar), a desktop app for running coding agents.

Agents browse in your own Chrome, with your logins, through the Kothar Chrome extension: a tab group per space, and you sign in yourself when a site asks.

## Installing it

In Kothar, open Settings → Extensions, turn on Community extensions, and install Browser from the Marketplace.
It's a community extension: it uses only Kothar's public
[extension API](https://github.com/billwang7599/kothar/blob/main/packages/extension-api/index.ts), the same one
anyone's extension uses. `manifest.json` lists everything it does through that API (`uses`), and Kothar shows that
list before you turn it on.

Browser used to come with Kothar. An install from then is offered it once, with an Install button, and
everything it saved (its settings and its files in Kothar's folder) is picked up again as it was.

## The Chrome extension

The Kothar Chrome extension (`src/chrome-extension/`) rides inside `main.mjs` (`npm run embed` writes
`src/chrome-extension-files.ts` from it; `npm run check` fails when that's behind). At start, Browser writes it into
its own folder in Kothar's, and Settings → Extensions → Browser shows that folder for Chrome's Load unpacked. Its id
comes from the key in its manifest, so it's the same wherever it's loaded from, and the pairing code is kept. Someone
who loaded it from inside the Kothar app, back when Browser came with Kothar, loads it once more from the new folder.

## Working on it

You need Node 26 or later.

```sh
npm install
npm run kothar      # fetches Kothar's source at the ref in .kothar-ref into ./kothar (or set KOTHAR_DIR)
npm run typecheck   # against Kothar's extension API
npm test            # on Kothar's own core and its fake engine; no real models
npm run build       # bundles src/ into main.mjs
npm run check       # checks main.mjs and manifest.json with Kothar's own checks
```

The tests start Kothar's core with this extension, as Kothar runs it. They never call a real model or engine.

To try a change in Kothar, build it, copy `manifest.json` and `main.mjs` into `<Kothar's folder>/community/browser/`,
and restart Kothar.

## Releases

Bump `version` in `manifest.json`, then push a tag of the same version (`v1.2.0` for `1.2.0`). The release workflow
typechecks, tests, builds and checks, then publishes `manifest.json` and `main.mjs` as the release's assets, the
Marketplace's release format. Kothar offers the new version as an update; it never checks GitHub on its own.

## License

MIT. Kothar itself is under its own license.
