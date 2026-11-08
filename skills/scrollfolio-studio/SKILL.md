---
name: scrollfolio-studio
description: Build a personal portfolio with a cursor-responsive avatar, scroll-scrubbed video story and project evidence panels. Use for a video scrollytelling homepage or a reusable portfolio starter; it does not create a 3D character or supply personal media.
---

# Scrollfolio Studio

Create a readable portfolio that connects a character/story to project evidence. The bundled starter uses plain HTML, CSS and JavaScript, with no runtime dependencies.

## Start with the actual inputs

Read the user's existing project and content before creating another site. Reuse its approved design when requested. Establish the destination, public content, actual project contributions, available media and hosting scope. Treat examples as examples, not as the user's work history.

For a new site, scaffold into a new or empty directory:

```text
python scripts/scaffold.py --output <destination>
```

Run this from the skill directory, or use the script's absolute path. `--profile <json-file>` optionally supplies the public content configuration. The script refuses a non-empty destination and never copies the current working directory or searches for a CV.

Edit `profile.json` in the generated site. It contains the name, positioning, project summaries, evidence type, limitations and optional links. The default content is explicitly fictional. Keep “recorded run”, “case study”, “project overview” and “research results” distinct. Render user text as text, not as executable HTML.

## Add the user's media

The starter works with an original CSS placeholder before media exists. For a real character, read [the media brief](references/media-brief.md), use only material the user can publish, and preserve original files. Do not upload to a generator, buy credits, deploy, or publish through permission inferred from this skill.

Set `media.intro`, `media.main`, `media.outro` to site-relative files. The main clip is paused and controlled by scroll; bookends may loop muted. To make the phone path independent of video autoplay, decode and byte-range support:

```text
python scripts/build_frames.py --input <main.mp4> --output <site>/assets/story-frames --ffmpeg <ffmpeg-path>
```

This optional build step requires local FFmpeg and Pillow. It processes one frame at a time, writes WebP atlases and a manifest, and refuses to overwrite an existing atlas set. Set `media.frames` to `assets/story-frames/manifest.json`. Do not install dependencies without applying the host's normal authorization rules.

On narrow/coarse-pointer devices, the frame path is chosen before assigning the main/outro video sources. Desktop keeps native paused-video seeking, with a same-origin Blob fallback when an explicit seek has no native range. Never transform the native video plane; use layout offsets for parallax. Recorded gaze poses require the user's own verified timestamps; absent those, use only the placeholder/parallax response.

## Make the evidence worth opening

Use one clear question, the user's contribution, an honest visual/flow and a limitation for each project. The three example folders are a starting structure, not a requirement to invent three projects. Keep the quick-reading/CV/contact path available without animation. Optional links stay absent until real URLs are supplied.

## Verify the rendered result

Serve the generated directory over local HTTP. Follow [architecture and checks](references/architecture.md). Test forward/backward scrolling, fast jumps, return to Home, each dialog, Escape/focus return, narrow/landscape layouts, reduced motion and a missing frame. Check pixels or screenshots; a moving timestamp alone does not prove a visible frame. Preserve the last good frame when a download fails and provide retry/dismiss controls.

Separate desktop viewport checks from physical-phone verification. Record the actual device/browser and user feedback when available. Do not claim a full device matrix or FPS that was not measured.

Before sharing, inspect every output file and link for private materials and third-party rights. Read [redistribution boundaries](references/redistribution.md) before adding external visual engines. The starter contains no React Bits code, personal avatar, CV, research figure, analytics, API key or deployment identity.

## Learn the process or prepare a companion film

Read [the learning path](references/learning-path.md) for detailed English/Chinese website and silent-film tutorials. The installed skill still bundles the website starter; the optional film renderer lives in the full public repository. Do not assume that renderer exists beside an installed skill. Use only owned media and truthful examples; generating clips, buying credits and publication need the user's actual authorization.
