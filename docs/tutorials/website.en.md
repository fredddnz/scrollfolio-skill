# Website: from an idea to a scroll-driven portfolio

[Tutorial home](README.md) · [中文](website.zh.md)

## 1. Define the job before the effects

Use one sentence: “A recruiter should remember my name, understand one thing I can build, and open the evidence.” Write the audience, desired action, constraints and out-of-scope items. For this project the constraints were a white background, a consistent character, English content and readable project evidence.

Make the first acceptance criteria observable:

- Name, role and location are visible on first load.
- Projects and contact remain usable when animation fails.
- Scrolling down advances the story; scrolling up returns to earlier frames.
- Opening a project answers problem, personal contribution, evidence and limitation.
- A phone shows the actual frames, not merely a changing time indicator.

Save these in `intent.md`. Use the [prompt recipes](prompts.md) to get a small design proposal. Approve the direction before asking for a whole site.

## 2. Run the smallest working version

Requirements: Python 3.10+; a browser; Git if you clone rather than download. Node is only needed for repository tests, not serving the website.

From the repository root:

```sh
python skills/scrollfolio-studio/scripts/scaffold.py --output ../my-scrollfolio
python -m http.server 8000 --bind 127.0.0.1 --directory ../my-scrollfolio
```

Open `http://127.0.0.1:8000`. You should see a fictional character and three example folders. Click a folder, use its flow buttons, close with Escape and try Motion off. The script refuses an existing non-empty folder: choose another destination rather than deleting work.

Use a terminal in the repository root. On Windows, if `python` is not available, use your installed Python executable or launcher; do not paste someone else's user-folder paths. Stop the local server with Ctrl+C when finished. Serve only the generated public folder.

## 3. Replace content before media

Edit `my-scrollfolio/profile.json`. Start with the public name, positioning and one project. Keep `example: true` until fictional claims have been replaced. An abbreviated project:

```json
{
  "id": "brief-checker",
  "title": "Brief Checker",
  "category": "CONNECT",
  "evidence": "Recorded local test",
  "question": "Did the prepared brief reach its expected review folder?",
  "contribution": "I checked the receipt, repaired the configured destination and reran the writer.",
  "steps": ["Input", "Receipt", "Check", "Human review"],
  "limitation": "Fictional input; no live model or production claim.",
  "url": null
}
```

This is an example, not a claim about your history. Replace it with your actual contribution. Use `project.image`, `imageAlt` and `imageCredit` for an image you can publish; use `url` for a real source. Leave unavailable links `null`. Evidence levels such as case study and recorded run are different.

The rendering code uses `textContent`, not HTML from the profile. Still review the entire profile before sharing: do not put API keys, private conversation logs, a local CV path or unpublished customer information in it. An optional CV must be a reviewed public copy.

## 4. Design the media as connected states

Plan three jobs for the footage:

| Media | Job | Behavior |
|---|---|---|
| `intro` | Introduce the character and optionally show recorded gaze poses | May loop muted or seek verified pose times |
| `main` | A coherent scene sequence: introduce → work → lift/float → conclude | Paused; scroll chooses the time |
| `outro` | A clean ending or short idle | Optional; otherwise hold main's last frame |
| `poster` | Immediate/static fallback | Remains when decoding fails |
| `frames` | Mobile atlas manifest derived from main | Canvas chooses visible image by progress |

If generating your own character clips, first approve a base image, pose references and start/end compositions. Keep identity, clothing, props, white stage, framing and lighting stable. A single simple movement is easier to inspect than several dramatic actions in one prompt. Save originals and compare endpoints before joining clips.

Creating media in Kling or another provider is optional and subject to its current access and terms. This repository does not generate, upload or download provider assets. It also does not reproduce a private tutorial or promise a free credit offer.

Put approved files under `my-scrollfolio/assets/`, using site-relative paths:

```json
"media": {
  "intro": "assets/intro.mp4",
  "main": "assets/main.mp4",
  "outro": null,
  "poster": "assets/poster.jpg",
  "frames": "assets/story-frames/manifest.json",
  "duration": 16,
  "gaze": {"front": 0, "right": 1.5}
}
```

Those gaze times are illustrative. Inspect your own clip and use real timestamps; a single still cannot magically turn its head. Without gaze samples, the starter offers the CSS character/parallax response only.

## 5. Understand the scroll contract

Read [app.mjs](../../skills/scrollfolio-studio/assets/starter/app.mjs) and [story-model.mjs](../../skills/scrollfolio-studio/assets/starter/core/story-model.mjs).

```text
progress = clamp(scrollY / scrollTravel, 0, 1)
targetTime = min(progress × duration, duration − 1/fps)
```

The starter uses four viewport lengths of scroll travel and a final viewport; it does not require one viewport per second of footage. More page height means slower progress for the same wheel movement. Avoid intercepting every wheel/touch event to fake speed. Start with natural scroll and tune the travel length after a real viewing check.

`requestAnimationFrame` eases toward the target; it does not autoplay main. On desktop, change `currentTime` only when the video is ready and not already seeking. See [MDN currentTime](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/currentTime). The time you requested and the frame that was actually presented are different signals; text cues should follow the presented time when available.

The intro/main/outro are layered elements with opacity transitions. Keep media ownership in one controller; stop hidden bookends and pause when a dialog is open or the tab is hidden. Do not implement several competing scroll controllers.

## 6. Make the phone path independent of paused-video decoding

The real project had an iPhone problem even after desktop checks. `muted`, `playsInline` and `preload` are useful attributes, not proof that scroll seeking will show every desired frame.

Use local FFmpeg and Pillow to build an atlas. Install Pillow in your own Python environment if needed; FFmpeg must be available locally.

```sh
python -m pip install Pillow
python skills/scrollfolio-studio/scripts/build_frames.py --input ../my-scrollfolio/assets/main.mp4 --output ../my-scrollfolio/assets/story-frames --ffmpeg /path/to/ffmpeg
```

On Windows, pass the full executable path in quotes if it contains spaces. Defaults are 24 fps, 704×396 images, eight frames per sheet and an explicit maximum of 1,440 decoded frames. Choose a new output folder for a new revision; the helper does not overwrite an atlas. It preserves the source and records its SHA-256 without publishing its local path.

The controller chooses frames on narrow/coarse-pointer devices **before assigning main/outro video sources**. The frame player keeps two image requests in flight and three decoded cache entries; this bounds its own retained references, not the browser's total memory. A late response must not replace a more recent scroll target. On an image failure, retain the last good frame, allow retry/dismiss and keep project reading available.

See [frame-player.mjs](../../skills/scrollfolio-studio/assets/starter/core/frame-player.mjs) and [media-transport.mjs](../../skills/scrollfolio-studio/assets/starter/core/media-transport.mjs). The latter handles same-origin desktop media with no usable native seek range; it is not a substitute for the phone atlas.

## 7. Debug visible behavior

| Symptom | Investigation | Lesson carried into this starter |
|---|---|---|
| Character disappears when scrolling | Source clip still decodes; compare the same frame with/without the video-plane transform | Use layout offsets for native-video parallax; avoid transforming that plane in this implementation. This was a project-specific compositing failure, not a universal browser law |
| Time changes but no image moves | Inspect actual presented frames, ready state, atlas painting and failed requests | Do not pass a test because only a timestamp changed |
| Phone gets a full-screen loading warning | Examine failure UI and poster visibility | Reading stays available; notices are non-blocking and dismissible |
| Effects obscure the name | Compare character, smoke and text rectangles at the real viewport | Constrain effects to their own area; keep the reading hierarchy |
| Last frame is blank or wrong | Check actual duration/fps, rounding and a partial atlas sheet | Cap at the last valid frame, not the next padded cell |
| Works locally, fails on host | Inspect media URLs, content type, ranges and same-origin access | Test the deployed public copy as a separate step |

Change one variable, reproduce the same input, and save before/after pixels. “AI says fixed” is not a check.

## 8. Finish one evidence panel

Give each folder one question, a contribution sentence, a diagram/image and a limitation. Keep long technical detail optional. Try to explain what changed between input and outcome. A recorded failure and human decision can be more useful than a wall of model logos.

Check keyboard entry, Escape, focus return, small landscape view, reduced motion, and no media. A CV link and quick reading should not depend on completing a character animation.

## 9. Review and share a public copy

Run the [checklist](checklist.md). A viewport simulation is not iPhone Safari; record the actual device/browser feedback separately. The personal V9.4 site's owner confirmed a recovery in iPhone Safari and Chrome; that is not blanket certification of this generic starter.

Inspect every file in the intended output, then deploy that directory to your chosen static host. A host may require an `index.html`, correct asset paths and usable media responses. Do not deploy a whole development workspace. Keep a previous version and a rollback note.

You now have a portfolio artifact and a repeatable collaboration process. Hiring response remains something to observe after sharing, not a metric invented by a tutorial.
