# 03-frame-flow

Status: every route streams through the sink. The text route renders up to twelve palette samples, then each frame at its cumulative presentation time; the images and vector routes already worked that way, and the tween route samples its prepared plan at each presentation time. That plan holds a sample on every ballistic contact as well as on the uniform grid, so a body that meets its plane between two samples still gets a frame. `stream_output` dispatches to the GIF and APNG writers, so the merge and rounding rules exist once. SVG export is not a frame stream and is specified in part 12.

## 3.1 Why two passes

A GIF needs one palette for the whole loop, and the palette must exist before the first frame is encoded. That forces two passes over the animation: a cheap sampling pass that builds the palette, then a rendering pass that quantises and writes.

The sampling pass takes up to 12 frames spread evenly across the loop, which is the rule the frozen Python already follows (section 1.2). It must be cheap enough to run before anything is written, so `tween` sampling is a pure function of time with no allocation, and a renderer's frame build for this pass may render at reduced size or reduced quality when the route allows it.

APNG needs no palette, so a route that writes one skips the sampling pass entirely and renders each frame once. The format is chosen from the output path before either pass; part 12 fixes the choice.

## 3.2 The sink

The writer owns the palette, the previous canvas and the disposal state. The renderer pushes frames into it.

```rust
pub trait FrameSink {
    fn push(&mut self, index: u32, pts_us: u64, frame: &Frame) -> Result<()>;
    fn finish(self) -> Result<OutputSummary>;
}
```

- `push` takes a presentation time, not a duration. The writer derives the delay from the difference between consecutive `pts_us`, so cumulative rounding stays in one place and a dropped frame cannot corrupt the grid.
- `index` is the frame's position in the plan. It lets the writer skip a frame that repeats the previous one and add its delay to the run, which is the merge rule.
- Held frames reach the writer in more than one way. A still hold is pushed once with the summed delay, a zoom hold renders every frame because the picture changes, and identical consecutive frames are merged by the writer either way. The tween route compares its sampled values, so a repeated pose is neither captured nor pushed and the stored frame keeps the delay; the other routes leave the comparison to the writer.

The sink is the only writer. A route that already holds its frames, such as the text route, renders twelve palette samples, starts the stream, then draws each frame, pushes it at its cumulative presentation time and drops it. There is no second path with its own merge or rounding rule. `stream_output` returns either writer; a route never calls the GIF encoder or the APNG encoder directly.

## 3.3 Disposal and deltas

Every GIF frame after the first is a tight delta rectangle against the canvas left by the previous one, with disposal method 1 (leave in place); a cleared area is repainted in a later frame rather than discarded. The writer therefore needs the previous canvas after disposal, and frames cannot be evaluated fully independently: the sink is ordered and synchronous.

A frame that repeats the previous one has nothing to draw, and the merge rule removes it before the encoder. A duplicate that still reaches the encoder is written as a single pixel, so its delay is counted and the picture is unchanged. APNG has no delta rectangles: a repeated frame is merged before the writer, and every remaining frame is the full canvas.

A two-slot pipeline is the limit of what is safe. The renderer borrows a buffer, the writer encodes it, and the buffer returns to the pool. More slots buy nothing, because the writer cannot proceed past a frame it has not received.

## 3.4 Memory budget

| canvas | RGBA8 per frame | 100 frames held | 1000 frames held |
|---|---|---|---|
| 480x270 | 518 KB | 52 MB | 518 MB |
| 1920x1080 | 8.3 MB | 830 MB | 8.3 GB |
| 3840x2160 | 33 MB | 3.3 GB | 33 GB |

Holding the loop is what the Python implementation does and what the port must not do. With a two-slot pipeline the working set is two frames plus the palette and the encoder state. Measured for the realistic case, 480x270 with 100 frames: peak working set 2.1 MiB and peak process memory about 5 MB, flat when the frame count rises to 1000.

The encoder also holds one index canvas, one byte per pixel, to measure each delta against. That is a quarter of an RGBA8 frame and is part of the encoder state above: at 480x270 it is 130 KB, and the peak measured in `tests/memory.rs` is 5.2 MiB at both 100 and 1000 frames.

## 3.5 Determinism

- No wall clock anywhere in the pipeline. Time comes from the plan, not from elapsed time.
- Integer microseconds in, one conversion to `f64` per sample.
- Parallel work is chunked by rows or by frame with a fixed order of output, never by "first finished".
- A random or threaded dither would break byte equality; dithering is a fixed error-diffusion pass.

## 3.6 Tests

- Two streaming runs of the same plan produce byte-identical GIF files. No materialised writer exists, so the test proves deterministic streaming rather than equality with a held frame list.
- The palette pass and the render pass agree on frame count and loop duration.
- A 1000-frame run keeps peak memory within a stated multiple of a 100-frame run.
- A hold produces one frame with the summed delay, not repeated frames.
- A ballistic contact between two uniform samples becomes one frame on the first grid point at or after it, held for at least max(40 ms, one frame); a contact on a sample leaves the plan unchanged.
- Every frame composited from its delta rectangles equals the frame that was pushed, compared as pixels by an independent decoder.
- An APNG decodes in the png crate with the same frame count, size and delay sum, and a corrupted chunk is refused.
- A failed write leaves no output file and no temp file.
