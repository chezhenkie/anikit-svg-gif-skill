# Animated GIF considerations

Mandatory before choosing or overriding a format default, and the validation checklist runs before delivery. Format constraints and the defaults the tools in this skill are built on. Numbers are specifics of GIF89a and common viewers, not preferences. GIF is the portable choice; APNG uses truecolor frames and the same timing and merge rules, so the palette and dither notes below do not apply to it.

## Format constraints

Read this section before choosing .gif, .apng or .svg, setting a delay under 20 ms, relying on transparency, setting a loop count, or promising a capability the format lacks.

- GIF is 8-bit indexed: at most 256 colors per frame. Truecolor and alpha gradients are impossible without banding.
- Delays are stored in centiseconds. Viewers round or clamp small values; Chrome maps 10 ms or less to 100 ms. Keep delays at 20 ms or more.
- Disposal mode 1 (do not dispose) is what this encoder writes: every frame is a tight delta rectangle drawn over the canvas the previous frame left, so a cleared area is repainted instead of discarded. Disposal 2 is the general technique for a rectangle that must be cleared, and it complicates palette handling for little gain on flat art.
- `loop=0` loops forever. Other values repeat that many times.
- One file can mix per-frame delays, dimensions and local palettes, but uniform size and a shared palette are what prevent jitter.

## Timing

Read this section before snapping delays to the 10 ms grid, merging identical frames, applying a timing rate, or closing a loop.

- Precompute animation state on a fixed grid. Never drive frames from a wall clock; output must be deterministic and reproducible.
- Merge consecutive identical states into one frame with a longer delay. Holds and duplicated frames cost nothing visually and shrink the file.
- Snap delays to the 10 ms grid through cumulative time, then emit differences, so rounding error cannot accumulate: `target = round(elapsed / 10) * 10`, `delay = max(20, target - emitted)`, then `emitted += delay`.
- A timing rate maps time rather than resampling the frames; resampling would duplicate or drop states.
- The loop must contain whole cycles. A seam that jumps in position, color or brightness is the most visible defect in a looping GIF.
- Frame count is the main cost driver. Halve fps before halving dimensions when text legibility matters.

## Palette

Read this section before `--colors`, `--dither`, transparency, brand colors, gradients, or a scene whose colors change across frames.

- Build one palette for all frames from frames sampled across the loop, using median cut. A palette taken from one frame misses colors that appear later and causes flicker.
- The routes matte transparency onto their background color, so every output is opaque. A transparent GIF would reserve index 0 and 255 colors; no route writes one.
- `dither=NONE` for flat art, text and diagrams. Dithering adds noise, breaks glyph edges and increases size.
- Floyd-Steinberg dithering helps photographic gradients and skin tones. It also makes the GIF larger and grainier on flat regions.
- Quantization can shift exact brand colors or drop a small moving accent: a 22 px red ball lost its hue at 16 and 32 colours and kept it only at 64. Verify the rendered output, not the source.
- Animated opacity and antialiased strokes add blend colours between the palette entries, and median cut can then shift a large flat colour: a 96-colour ring turned brown. Check large areas in the rendered frames before cutting the colour count.

## Frames and determinism

Read this section before expecting byte-identical reruns, atomic write and readback, a preview still, or a large frame count.

- Render every frame the same way, with the same font, viewport and background. Two runs over the same input must produce identical files.
- Write to a temp file, read it back, verify frame count, duration sum and pixel size, then rename. A printed path should always point to a complete file.
- Save a still preview of one frame. Palette problems and layout errors are visible without playing the animation.

## ASCII

Read this section before the ascii route, a custom font, glyphs outside the default coverage, ANSI or tabs, or a grid above roughly 120x40.

- Use a monospace font and a fixed advance: `x = col * advance`, `y = row * line_height`. Centering each glyph individually breaks the grid.
- Line height comes from font ascent plus descent, not from the point size alone.
- Verify glyph coverage for box drawing, block elements and braille. Missing glyphs render as boxes or nothing.
- Parse ANSI SGR before layout: basic colors, bright colors, 256-color and truecolor foregrounds. A reset returns to the default color.
- Expand tabs to spaces and pad all frames to one grid; differing frame sizes are not allowed.
- Keep grids modest, around 120x40 cells. A 200x80 grid at 28 px glyphs is a very large canvas.

## Image folders

Read this section before the images route with EXIF, mixed sizes, transparency, Ken Burns zoom or hundreds of photos, and before estimating holds and transitions.

- Sort files naturally, so `pic-2` comes before `pic-10`.
- Apply EXIF orientation before cropping. Phone photos are routinely sideways without it.
- Fit every image to one canvas: cover crops, contain pads on a background color. Mixing sizes is not possible in one GIF frame sequence.
- Ken Burns zoom needs a source larger than the target. Build a 2x base once, crop a window per frame and resize down; upscaling the target itself loses detail.
- Holds, transitions and the loop seam all consume frames. A five-image reel at 12 fps with 1.2 s holds and 0.5 s fades plans 100 frames and stores about 35: five holds and the thirty blends.
- Frames stream, so memory follows the canvas and the palette, not the photo count. Hundreds of photos at 800 px grow the time and the file, and the file is often unusable. Cut count, width or fps first.

## SVG and HTML

Read this section before vector, tween, SVG export or import, and when the page uses CSS, SMIL, WAAPI, a script that starts animations, a JS canvas, WebGL, external fonts or relative assets, or when choosing `--dpr` or a browser.

- SVG needs a rasterizer. The binary drives an installed Chromium based browser directly over the DevTools protocol, which handles CSS, SMIL, filters, text and web fonts consistently.
- Pause animations, then seek each frame to an explicit time. Web Animations exposes `currentTime`; SMIL exposes `setCurrentTime`. Screenshots taken against real time are not deterministic.
- Match the viewport to the drawing, or set it explicitly. The page wrapper fits the SVG to the viewport and keeps its aspect ratio.
- Relative images, fonts and CSS in an SVG resolve against its own directory through a base URL.
- Preset transforms need a transform origin at the center and `transform-box: fill-box` inside SVG. Rotating the root can clip corners at the viewport edge.
- `devicePixelRatio` 2 doubles captured pixels for crisper text; the GIF is twice as large.
- JavaScript is not the limit; a seekable timeline is. The browser runs the page's scripts, inline or from a file, with no Node, and a script may start CSS or WAAPI animations. A canvas or WebGL surface, or a script that writes positions by hand every frame, has no timeline to position, so it needs a frame hook that renders at a requested time, or pre-rendered frames.
- External web fonts and network assets make capture slow and non-deterministic. Inline them when possible.
- The drawing is trusted input: its scripts run in the browser with the host's network reach, so a drawing can send what it carries to a remote host. Use artwork you trust; a drawing cannot read other local files.

## Scaling and size

Read this section before choosing canvas dimensions, downscaling or a host file-size cap, and before deciding whether to cut fps or dimensions.

- Render at the target size. If downscaling, resize each frame with LANCZOS; resizing the finished GIF does not work.
- Keep ASCII cells at least 8x16 px so glyph strokes survive quantization; the embedded face reaches that floor at 14 px, so 13 px is below it.
- Reduce the frame count before the dimensions when text must stay sharp. Reduce the dimensions before the frame count when motion is the point.
- Check the output size against the host. Chat and README embeds often cap around 5-10 MB.

## Alternatives

Read this section before proposing WebM, MP4, WebP or ffmpeg, and when APNG's color is the reason for the choice.

- APNG: truecolor, precise timing, browser support. The writer stores RGB8 without alpha; files are larger, and chat apps support it patchily.
- WebM or MP4: best for long, high-fps, truecolor sequences. Needs codec tooling and is not an image.
- GIF remains the most portable option for READMEs, chat and email.

## Validation checklist

Run this checklist before reporting, alongside the motion checklist in kinetic-motion.md.

- Frame count and duration sum match intent.
- Dimensions and file size are acceptable for the host.
- The loop seam has no jump in position, color or brightness.
- Colors match the source after quantization; gradients do not band visibly.
- Two runs over the same input produce identical bytes.
- The GIF plays in a browser or image viewer, not only in the generating library.
