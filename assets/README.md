# Free game assets

Browse **240 assets in 21 packs** by genre and type. Open a pack for descriptions and individual downloads, or [preview the collection on Ant Games](https://antgames.ai/assets/).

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
node tools/assets.mjs pack sci-fi-backgrounds --out downloads
```

Downloads use the original files on Ant Games. The CLI checks the byte count and SHA-256 digest before saving. It keeps matching files and refuses to replace different ones. Run `node tools/assets.mjs --help` for size, duration, format and decoder filters.

For an agent with web access, start with [the small index](https://antgames.ai/assets/index.json), choose a genre and type, and open the matching `manifest`. Each file has a stable `id`, `url`, technical metadata and license. For offline selection use [catalog.json](catalog.json). [Agent guide](llms.txt)

## Browse by genre and type

| Genre | Asset type | Files | Download | Manifest |
| --- | --- | ---: | --- | --- |
| Adventure | [Backgrounds](packs/adventure-backgrounds.md) | 6 | [ZIP · 10.1 MB](https://antgames.ai/assets/packs/adventure-backgrounds.zip) | [JSON](https://antgames.ai/assets/adventure-backgrounds/index.json) |
| Adventure | [Music](packs/adventure-music.md) | 6 | [ZIP · 2.7 MB](https://antgames.ai/assets/packs/adventure-music.zip) | [JSON](https://antgames.ai/assets/adventure-music/index.json) |
| Adventure | [Sound effects](packs/adventure-sounds.md) | 15 | [ZIP · 4.5 MB](https://antgames.ai/assets/packs/adventure-sounds.zip) | [JSON](https://antgames.ai/assets/adventure-sounds/index.json) |
| Arcade | [Sound effects](packs/arcade-sounds.md) | 15 | [ZIP · 5.0 MB](https://antgames.ai/assets/packs/arcade-sounds.zip) | [JSON](https://antgames.ai/assets/arcade-sounds/index.json) |
| Casual | [3D models](packs/casual-models.md) | 27 | [ZIP · 9.7 MB](https://antgames.ai/assets/packs/casual-models.zip) | [JSON](https://antgames.ai/assets/casual-models/index.json) |
| Casual | [Icons](packs/casual-icons.md) | 22 | [ZIP · 39.4 MB](https://antgames.ai/assets/packs/casual-icons.zip) | [JSON](https://antgames.ai/assets/casual-icons/index.json) |
| Casual | [Portraits](packs/casual-portraits.md) | 8 | [ZIP · 19.1 MB](https://antgames.ai/assets/packs/casual-portraits.zip) | [JSON](https://antgames.ai/assets/casual-portraits/index.json) |
| Casual | [Music](packs/casual-music.md) | 6 | [ZIP · 4.4 MB](https://antgames.ai/assets/packs/casual-music.zip) | [JSON](https://antgames.ai/assets/casual-music/index.json) |
| Fantasy | [Sprites](packs/fantasy-sprites.md) | 22 | [ZIP · 43.2 MB](https://antgames.ai/assets/packs/fantasy-sprites.zip) | [JSON](https://antgames.ai/assets/fantasy-sprites/index.json) |
| Fantasy | [Icons](packs/fantasy-icons.md) | 17 | [ZIP · 23.3 MB](https://antgames.ai/assets/packs/fantasy-icons.zip) | [JSON](https://antgames.ai/assets/fantasy-icons/index.json) |
| Fantasy | [Backgrounds](packs/fantasy-backgrounds.md) | 9 | [ZIP · 21.3 MB](https://antgames.ai/assets/packs/fantasy-backgrounds.zip) | [JSON](https://antgames.ai/assets/fantasy-backgrounds/index.json) |
| Horror | [Sprites](packs/horror-sprites.md) | 6 | [ZIP · 277 KB](https://antgames.ai/assets/packs/horror-sprites.zip) | [JSON](https://antgames.ai/assets/horror-sprites/index.json) |
| Sci-fi | [Backgrounds](packs/sci-fi-backgrounds.md) | 15 | [ZIP · 46.8 MB](https://antgames.ai/assets/packs/sci-fi-backgrounds.zip) | [JSON](https://antgames.ai/assets/sci-fi-backgrounds/index.json) |
| Sci-fi | [Portraits](packs/sci-fi-portraits.md) | 6 | [ZIP · 1.6 MB](https://antgames.ai/assets/packs/sci-fi-portraits.zip) | [JSON](https://antgames.ai/assets/sci-fi-portraits/index.json) |
| Sci-fi | [3D models](packs/sci-fi-models.md) | 5 | [ZIP · 17.2 MB](https://antgames.ai/assets/packs/sci-fi-models.zip) | [JSON](https://antgames.ai/assets/sci-fi-models/index.json) |
| Sci-fi | [Textures](packs/sci-fi-textures.md) | 8 | [ZIP · 7.3 MB](https://antgames.ai/assets/packs/sci-fi-textures.zip) | [JSON](https://antgames.ai/assets/sci-fi-textures/index.json) |
| Sci-fi | [Icons](packs/sci-fi-icons.md) | 6 | [ZIP · 11.1 MB](https://antgames.ai/assets/packs/sci-fi-icons.zip) | [JSON](https://antgames.ai/assets/sci-fi-icons/index.json) |
| Sci-fi | [Sound effects](packs/sci-fi-sounds.md) | 11 | [ZIP · 5.4 MB](https://antgames.ai/assets/packs/sci-fi-sounds.zip) | [JSON](https://antgames.ai/assets/sci-fi-sounds/index.json) |
| Simulation | [Music](packs/simulation-music.md) | 4 | [ZIP · 2.5 MB](https://antgames.ai/assets/packs/simulation-music.zip) | [JSON](https://antgames.ai/assets/simulation-music/index.json) |
| Simulation | [Sound effects](packs/simulation-sounds.md) | 14 | [ZIP · 4.3 MB](https://antgames.ai/assets/packs/simulation-sounds.zip) | [JSON](https://antgames.ai/assets/simulation-sounds/index.json) |
| Strategy | [Icons](packs/strategy-icons.md) | 12 | [ZIP · 23.6 MB](https://antgames.ai/assets/packs/strategy-icons.zip) | [JSON](https://antgames.ai/assets/strategy-icons/index.json) |

## License

Use and modify the files for free in personal or commercial projects. Credit is optional. Standalone redistribution, repackaging and resale are prohibited. The [asset license](LICENSE.txt) applies separately from the OpenGames MIT code license. Share [the download page](https://antgames.ai/assets/) when someone needs the original files.
