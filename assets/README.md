# The asset library has moved to [OpenAssets](https://github.com/daphne-capital/OpenAssets)

[Browse previews](https://antgames.ai/assets/) · [Pack index](https://raw.githubusercontent.com/daphne-capital/OpenAssets/main/index.json) · [Full catalog](https://raw.githubusercontent.com/daphne-capital/OpenAssets/main/catalog.json) · [Agent guide](https://github.com/daphne-capital/OpenAssets/blob/main/llms.txt) · [CC0 1.0](https://github.com/daphne-capital/OpenAssets/blob/main/LICENSE.txt)

Ant Games has released the assets under [CC0 1.0 Universal](https://github.com/daphne-capital/OpenAssets/blob/main/LICENSE.txt). The catalog, pack guides and download tool live in OpenAssets. Existing IDs and download URLs still work. You can build and play OpenGames projects without this checkout.

## Use from OpenGames

Clone OpenAssets next to the engine once, then run the existing commands from the OpenGames root.

```sh
git clone https://github.com/daphne-capital/OpenAssets.git ../OpenAssets
node tools/assets.mjs packs --genre fantasy --json
node tools/assets.mjs search fox --genre casual --type model --json
node tools/assets.mjs show casual-models/fox --json
node tools/assets.mjs fetch casual-models/fox --out games/my-game/assets
```

Replace `my-game` with your game's folder name. For a checkout elsewhere, set `OPENASSETS_DIR` to its root. Search works offline. The download tool verifies file size and SHA-256, keeps matching files, and refuses to overwrite different files. Keep the files your game uses in its own `assets/` directory.

For visual effects, see [OpenVFX](https://github.com/daphne-capital/OpenVFX) and the [OpenGames integration notes](../docs/OPENVFX.md).
