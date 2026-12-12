# Unveiled 2

An interactive Bible study of body, soul and spirit. The website is static and needs no build, API key or analytics service. Serve the directory containing index.html over HTTP or HTTPS. All public assets use relative paths. For GitHub Pages use main and the repository root.

## Experience

- Choose Explore the layers to enter the hologram directly. Select a figure, drag horizontally, use the arrow keys, or unite and separate the three. Flesh illustrates a condition.
- Trace the new birth follows Nicodemus, Ezekiel, new creation and the renewing of the mind.
- Watch film plays the full sequence. Scrolling through the next section scrubs the same film. The chapters begin at 0, 6 and 12 seconds. The film runs for 17 seconds.
- Search the KJV by reference or phrase. Select a colour key to focus the figure. The study distinguishes its own interpretation from the Bible text. The 50 guided passages have explicit phrase mappings. Other results get limited word matching. No rule assumes every use of flesh means corruption.
- Tree discoveries are stored locally under unveiledTree. The study can be reset after finding all six points. No personal data is sent to a server.

## Text and rendering

The bundled KJV is a 31,102-verse King James Version (1769) data set. kjv.bin is a gzip-compressed JSON object keyed by reference. selected.json holds the guided subset for startup and fallback. To change the notes, layer descriptions, questions, or tree, edit study.mjs and keep selected.json in sync. Phrase mappings are case-sensitive. Each verse is a single key. The accents in the illustration carry symbolic meaning and do not locate the human spirit anatomically.

The hologram uses an orthographic particle renderer with surface normals, depth shading and additive lighting in light.mjs. Its fitted suit, hands and head use the [MakeHuman hm08 mesh](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) released under CC0. To regenerate art/form.bin put that source file at base.obj and run python tools/form.py with NumPy installed. Cormorant Garamond and DM Sans are bundled with the respective SIL Open Font Licenses.

ChatGPT generated the original images. The first shot was animated with Higgsfield Hailuo. The second and third were rendered with code. To render the two local sequences from the GitHub project root, install @napi-rs/canvas 1.2.1 and FFmpeg and run the following for each mode, two or tree.

```sh
node tools/render.mjs two | ffmpeg -f rawvideo -s 1280x720 -pix_fmt rgba -framerate 30 -i - -c:v libx264 -pix_fmt yuv420p two.mp4
node tools/render.mjs tree | ffmpeg -f rawvideo -s 1280x720 -pix_fmt rgba -framerate 30 -i - -c:v libx264 -pix_fmt yuv420p tree.mp4
```

The published MP4 is a web-optimised composite at 1280 × 720, 30 fps. It contains no recording of the uploaded teaching references. Sound in the experience is generated on demand with Web Audio.
