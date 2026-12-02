# Contact sheet route

Parked, not approved. A sheet supports the eye; it does not gate a clip. The run-3 clips are judged by playing them, and the owner's eye decides (docs/motion-modes.md). The binary keeps six routes; `anikit sheet` is not one.

## Job

A contact sheet shows every stored frame of an animation in order, at a readable size, with its frame number and delay. It helps one look at frame order, spacing, duplicated frames, a near hang at a turn and the loop seam. It does not replace playback, the pixel diff, the manifest delays or per-frame measurements; at cell scale a 1 to 2 px seam difference, a palette band or an antialiased edge disappears.

The design below is evidence for a development tool, not a route to build. Any sheet work waits until the five run-3 clips pass, and then only as a dev tool, not a shipped route.

## Command

    anikit sheet <input> -o sheet.png [options]

Input is one of:

- a GIF or APNG: the stored frames and their delays.
- a folder of images: natural sort, the same reader as the images route.
- an SVG or HTML page: captured in the browser through the code the vector route uses, then tiled.
- a static SVG: one cell, or the sample times given by `--times`.

Options:

    --cols N            columns, default the square root of the frame count
    --cell-width N      width of one cell in pixels, default 240
    --gap N             gap and margin, default 8
    --bg COLOUR         sheet background, default #111418
    --labels MODE       on or off (default on): frame number and delay
    --label-size N      label text size, default 12
    --align MODE        none or bbox (default none)
    --times LIST        sample times in ms for a static drawing
    --duration SEC      capture length for an animated page (default 2)
    --fps N             capture rate (default 25)
    --dpr N             device pixel ratio, 1 or 2 (default 1)
    --browser PATH      Chromium based browser to drive

## Crate

New crate `anikit-sheet` with a dependence on `anikit-core`, `image` and `anikit-render-text` only. No browser code, no SVG parsing, no GIF encoding. The crate receives raster frames and returns one image.

    pub struct Frame { pub pixels: RgbaImage, pub delay_ms: u32 }
    pub struct Options { cols, cell_width, gap, bg, labels, label_size, align }
    pub fn compose(frames: &[Frame], options: &Options) -> Result<RgbaImage>
    pub fn layout(count: usize, cell: (u32, u32), options: &Options) -> Grid

`Frame` keeps the sheet independent of the output core and lets the CLI feed it from any source.

## Pipeline

1. The CLI parses the route and dispatches on the input extension.
2. A source yields frames: raster decode, folder scan, or page capture. Frames arrive already sized; the sheet does not read files.
3. `compose` scales each frame to the cell width, lays out the grid, draws labels, and returns one RGBA image.
4. The CLI writes the PNG with its existing writer and verifies the file.

Scaling uses one filter for every frame, area averaging for downscale, so no frame gets a different treatment. Cell height follows the first frame's aspect; a later frame of another size is letterboxed, not stretched.

## Layout

- Cell count `n`; columns `c`; rows `ceil(n / c)`.
- Label strip under each cell, `label_size * 1.5` tall, background `bg`, text in the frame number and delay.
- Sheet width is `c * cell_width + (c + 1) * gap`, height follows the rows.
- Frames fill left to right, top to bottom, in stored order. A short last row stays empty rather than stretching.

## Alignment

`--align bbox` crops every frame to its content box, then places the crop in the cell by its centre. It exists to compare deformation across frames, and it hides position errors by design, so it is off by default and never used for a seam check. The default sheet must show a jump at the seam as it is.

## Sources

Raster input reuses `anikit-render-raster` decoding, including the natural sort and the extension list. The page source reuses the vector route capture: navigate, pause clocks, seek per sample, screenshot. A static page is captured once; `--times` takes explicit millisecond samples.

## CLI

- The route table stays at six. A sheet would be a dev tool, not a route; parked.
- `-o` is required; the extension must be `.png`.
- Refuse `--duration`, `--fps`, `--dpr`, `--times` and `--browser` on raster input instead of ignoring them.
- Refuse `--align` on a single frame.

## Tests

- Layout: 1, 5, 12 frames; odd counts; gap and label arithmetic.
- Compose: a fixture GIF of 3 frames yields a sheet of the computed size and the expected cell backgrounds.
- Labels: two frames with distinct delays produce two different label pixels.
- Raster refusals: an option that belongs to the page source fails before reading.
- Page source: one browser fixture, labelled like the vector fixture and skipped where no browser is found.
- Hygiene: the crate joins the workspace list and the crate list test in `repo_hygiene.rs`.

## Build order

1. Crate skeleton with layout and compose, unit tested without a browser.
2. CLI route for GIF, APNG and folder input.
3. Page source through the vector capture, with the static case.
4. Docs and bundle: one line in SKILL.md, one example in the workflow, the command in the usage page.

Cargo runs in WSL. A release needs a version bump, a changelog section and a rebuilt bundle; nothing ships without the owner's word.

## Open questions

- Default cell width: 240 keeps a 60 frame animation near 2000 px wide.
- Labels on by default, or only when asked.
- Resolved: not a required check. The agent may use a sheet; the owner plays the clip, and playback is the check.
