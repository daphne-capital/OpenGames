# Free game assets

Browse **1242 assets in 40 packs** by genre and type. Open a pack for descriptions and individual downloads, or [preview the collection on Ant Games](https://antgames.ai/assets/).

<a href="packs/sci-fi-backgrounds.md"><img height="118" src="https://antgames.ai/assets/previews/sci-fi-backgrounds/ringed-planet.webp" alt="Ringed planet"></a>
<a href="packs/fantasy-sprites.md"><img height="118" src="https://antgames.ai/assets/previews/fantasy-sprites/frost-stag.webp" alt="Frost stag"></a>
<a href="packs/casual-models.md"><img height="118" src="https://antgames.ai/assets/previews/casual-models/fox.webp" alt="Fox"></a>

## Use from a terminal or AI coding assistant

The catalog is included in OpenGames. Search and inspect it offline with Node.js. Download only the files you need. No package install or API key is required.

```sh
node tools/assets.mjs packs --genre fantasy --json
node tools/assets.mjs search fox --genre casual --type model --max-triangles 20000 --limit 3 --json
node tools/assets.mjs search stag --type sprite --transparent --json
node tools/assets.mjs show casual-models/fox --json
node tools/assets.mjs fetch casual-models/fox fantasy-sprites/frost-stag --out my-game/assets
```

Downloads use the original files on Ant Games. The CLI checks the byte count and SHA-256 digest before saving. It keeps matching files and refuses to replace different ones. Run `node tools/assets.mjs --help` for size, duration, format and decoder filters.

For an agent with web access, start with [the small index](https://antgames.ai/assets/index.json), choose a genre and type, and open the matching `manifest`. Each file has a stable `id`, `url`, technical metadata and license. For offline selection use [catalog.json](catalog.json). Each file has a `licenseId` (always `antgames`). [Agent guide](llms.txt)

## Browse by genre and type

| Genre | Asset type | Files | Manifest |
| --- | --- | ---: | --- |
| Adventure | [Backgrounds](packs/adventure-backgrounds.md) | 14 | [JSON](https://antgames.ai/assets/adventure-backgrounds/index.json) |
| Adventure | [Music](packs/adventure-music.md) | 12 | [JSON](https://antgames.ai/assets/adventure-music/index.json) |
| Adventure | [Sound effects](packs/adventure-sounds.md) | 15 | [JSON](https://antgames.ai/assets/adventure-sounds/index.json) |
| Adventure | [Icons](packs/adventure-icons.md) | 25 | [JSON](https://antgames.ai/assets/adventure-icons/index.json) |
| Adventure | [Sprites](packs/adventure-sprites.md) | 3 | [JSON](https://antgames.ai/assets/adventure-sprites/index.json) |
| Adventure | [Textures](packs/adventure-textures.md) | 5 | [JSON](https://antgames.ai/assets/adventure-textures/index.json) |
| Adventure | [3D models](packs/adventure-models.md) | 8 | [JSON](https://antgames.ai/assets/adventure-models/index.json) |
| Arcade | [Sound effects](packs/arcade-sounds.md) | 15 | [JSON](https://antgames.ai/assets/arcade-sounds/index.json) |
| Casual | [3D models](packs/casual-models.md) | 111 | [JSON](https://antgames.ai/assets/casual-models/index.json) |
| Casual | [Icons](packs/casual-icons.md) | 281 | [JSON](https://antgames.ai/assets/casual-icons/index.json) |
| Casual | [Portraits](packs/casual-portraits.md) | 12 | [JSON](https://antgames.ai/assets/casual-portraits/index.json) |
| Casual | [Music](packs/casual-music.md) | 15 | [JSON](https://antgames.ai/assets/casual-music/index.json) |
| Casual | [Sprites](packs/casual-sprites.md) | 270 | [JSON](https://antgames.ai/assets/casual-sprites/index.json) |
| Casual | [Backgrounds](packs/casual-backgrounds.md) | 2 | [JSON](https://antgames.ai/assets/casual-backgrounds/index.json) |
| Fantasy | [Sprites](packs/fantasy-sprites.md) | 46 | [JSON](https://antgames.ai/assets/fantasy-sprites/index.json) |
| Fantasy | [Icons](packs/fantasy-icons.md) | 57 | [JSON](https://antgames.ai/assets/fantasy-icons/index.json) |
| Fantasy | [Backgrounds](packs/fantasy-backgrounds.md) | 13 | [JSON](https://antgames.ai/assets/fantasy-backgrounds/index.json) |
| Fantasy | [3D models](packs/fantasy-models.md) | 4 | [JSON](https://antgames.ai/assets/fantasy-models/index.json) |
| Fantasy | [Portraits](packs/fantasy-portraits.md) | 2 | [JSON](https://antgames.ai/assets/fantasy-portraits/index.json) |
| Fantasy | [Music](packs/fantasy-music.md) | 4 | [JSON](https://antgames.ai/assets/fantasy-music/index.json) |
| Horror | [Sprites](packs/horror-sprites.md) | 6 | [JSON](https://antgames.ai/assets/horror-sprites/index.json) |
| Horror | [Music](packs/horror-music.md) | 1 | [JSON](https://antgames.ai/assets/horror-music/index.json) |
| Sci-fi | [Backgrounds](packs/sci-fi-backgrounds.md) | 42 | [JSON](https://antgames.ai/assets/sci-fi-backgrounds/index.json) |
| Sci-fi | [Portraits](packs/sci-fi-portraits.md) | 11 | [JSON](https://antgames.ai/assets/sci-fi-portraits/index.json) |
| Sci-fi | [3D models](packs/sci-fi-models.md) | 20 | [JSON](https://antgames.ai/assets/sci-fi-models/index.json) |
| Sci-fi | [Textures](packs/sci-fi-textures.md) | 15 | [JSON](https://antgames.ai/assets/sci-fi-textures/index.json) |
| Sci-fi | [Icons](packs/sci-fi-icons.md) | 28 | [JSON](https://antgames.ai/assets/sci-fi-icons/index.json) |
| Sci-fi | [Sound effects](packs/sci-fi-sounds.md) | 11 | [JSON](https://antgames.ai/assets/sci-fi-sounds/index.json) |
| Sci-fi | [Sprites](packs/sci-fi-sprites.md) | 123 | [JSON](https://antgames.ai/assets/sci-fi-sprites/index.json) |
| Sci-fi | [UI elements](packs/sci-fi-ui.md) | 2 | [JSON](https://antgames.ai/assets/sci-fi-ui/index.json) |
| Sci-fi | [Music](packs/sci-fi-music.md) | 17 | [JSON](https://antgames.ai/assets/sci-fi-music/index.json) |
| Simulation | [Music](packs/simulation-music.md) | 8 | [JSON](https://antgames.ai/assets/simulation-music/index.json) |
| Simulation | [Sound effects](packs/simulation-sounds.md) | 14 | [JSON](https://antgames.ai/assets/simulation-sounds/index.json) |
| Simulation | [Backgrounds](packs/simulation-backgrounds.md) | 2 | [JSON](https://antgames.ai/assets/simulation-backgrounds/index.json) |
| Simulation | [3D models](packs/simulation-models.md) | 6 | [JSON](https://antgames.ai/assets/simulation-models/index.json) |
| Simulation | [Sprites](packs/simulation-sprites.md) | 1 | [JSON](https://antgames.ai/assets/simulation-sprites/index.json) |
| Simulation | [Icons](packs/simulation-icons.md) | 5 | [JSON](https://antgames.ai/assets/simulation-icons/index.json) |
| Strategy | [Icons](packs/strategy-icons.md) | 12 | [JSON](https://antgames.ai/assets/strategy-icons/index.json) |
| Strategy | [3D models](packs/strategy-models.md) | 2 | [JSON](https://antgames.ai/assets/strategy-models/index.json) |
| Strategy | [Music](packs/strategy-music.md) | 2 | [JSON](https://antgames.ai/assets/strategy-music/index.json) |

## License

Every file is free to use and modify in personal or commercial projects, and credit is optional. The license is stated in every manifest and on every file card. Files are downloaded one at a time; there are no archives.

Every file is an Ant Games original (license “Ant Games”): free in personal and commercial projects, credit optional. Standalone redistribution, repackaging and resale are prohibited. [Ant Games asset license](LICENSE.txt)

Asset licenses apply separately from the OpenGames MIT code license. Share [the download page](https://antgames.ai/assets/) when someone needs the original files.
