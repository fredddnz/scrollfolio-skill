# Silent film practice renderer

Original vector actor + diagrams → SVG → Sharp PNG → local FFmpeg H.264. No model calls, personal footage or provider credits.

Read the complete [English film tutorial](../../docs/tutorials/film.en.md) or [中文影片教程](../../docs/tutorials/film.zh.md).

## Run

Node 20.9+, npm and a local FFmpeg with `libx264`:

```sh
npm ci
node render.cjs --output output-v1
```

Run inside this directory. Put FFmpeg on PATH or set `FFMPEG` to its executable. For maintainers using an already installed Sharp, `SCROLLFOLIO_SHARP` may point to that module; ordinary users need only `npm ci`. No machine-specific path is bundled.

| Argument | Default | Contract |
|---|---|---|
| `--output` | Required | New directory; never overwrite an existing directory |
| `--seconds` | 30 | Positive, at most 60; all story beats rescale into this duration |
| `--fps` | 24 | Integer 1–60, total whole frames ≤1800 |
| `--width`, `--height` | 1080, 1350 | Even integer dimensions 320–3840; preserve 4:5 to avoid stretching |
| `--name`, `--role`, `--location` | Fictional defaults | XML-escaped; keep labels short and inspect text fit |

Outputs: `film.mp4`, `poster.png`, `contact.png`, `render.json`. The sample is illustration, not a recorded AI execution. Human review stays pending. Source and original instructions are MIT licensed.

## Modify one thing at a time

1. Change one caption in `scene.cjs`.
2. Render to a new directory at 432×540 for a quick preview.
3. Check the movement and phone-sized reading.
4. Restore the 30-second duration and 1080×1350 for pacing/final review.
5. Decode the actual MP4 with FFmpeg and record its hash.

For real footage, supply owned clips and source-frame mappings yourself; the geometric actor does not turn into a realistic 3D model. See the main tutorial's manual-anchor and media sections.
