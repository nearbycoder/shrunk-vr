# Contributing

Bug reports, playtest notes and pull requests are all welcome. Notes from a real headset are especially useful: say which one, which browser, and whether you used hands or controllers.

## Set up

You need Node 22 or newer, clang 19 or newer, and lld (for `wasm-ld`), on macOS arm64 or Linux. The browser tests also need Google Chrome.

```sh
npm install
npm run setup    # fetches the Blood compiler into .work/
npm run dev      # builds, then serves http://127.0.0.1:8080/
```

The marketing page is at `/` and the game is at `/play/`. WebXR needs HTTPS or localhost; [docs/headsets.md](docs/headsets.md) covers playing and testing on a headset.

## Find your way around

| Folder | What is there |
| --- | --- |
| `game/` | The rules and the world, in Blood, compiled to Wasm |
| `web/play/` | The game client: hands, controls, tutorial, headset sessions |
| `web/engine/`, `web/levels/` | Rendering, saves, and the rooms |
| `web/site/`, `web/index.html` | The marketing page |
| `vendor/blood-xr/` | The Blood XR engine, with this game's extensions |
| `tests/` | Rules (`unit`), and the real client in Chrome (`browser`) |

`web/schema.js` holds the numbers shared by Blood and JavaScript. Saves depend on them, so add to the end of a list and never reorder one.

## Before a pull request

```sh
npm run build
npm test
npm run test:browser
```

The tests run against `dist/`, so build first. Design for hands in a headset first, then check that a flat screen still works.

## Publishing

Maintainers run `npm run publish:pages` from a clean, pushed `main`. It builds the site and pushes it to the `gh-pages` branch.

Contributions are made under the [MIT licence](LICENSE).
