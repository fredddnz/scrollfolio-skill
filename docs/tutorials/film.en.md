# Film: make a 30-second silent workflow story

[Tutorial home](README.md) · [中文](film.zh.md) · [Runnable example](../../examples/silent-film/README.md)

## 1. Give the film one job

For a recruiting film: make the person memorable, then show a useful decision and its consequence. Write the audience, one business problem, the contribution and the next action. “Show all my projects” produces a different film from “show how I get a stalled workflow ready for review.”

The personal project moved away from long project descriptions and a failure-only opening. A broken task is a starting point; locating a cause, choosing a repair and verifying the handover are the useful parts. The illustrative case used prepared fictional input, not an undisclosed customer incident or a live model benchmark.

## 2. Plan the seven beats

| Time | Question answered | Visual | Actor connection |
|---|---|---|---|
| 0–2s | Who are you and what do you want to make work? | Name/role/location plus a short proposition | A recorded gaze activates the keyword |
| 2–5s | What needs attention? | Brief handover pauses; file remains visible | Gaze points to the task and scan tool |
| 5–9s | What did you discover? | Expected versus actual destination | Existing gesture cues a scan, then mismatch is revealed |
| 9–15s | What did you decide? | Model / Path / Human; select the supported cause | Selected Path leaves the graph and follows the raised laptop |
| 15–20s | What changed? | Preserve draft; repair destination; show output | Working-laptop cue drives the repair line |
| 20–25s | How was it checked? | Same output → checks → pending human review | Actor looks toward the handover, without pretending to approve it |
| 25–30s | What should the viewer do? | A short invitation and portfolio direction | Return to the same character and visual language |

This is a reusable pattern, not a claim that every failure is a path mismatch. Use your own evidence. Do not render a successful final node if the actual result is still failed or pending.

## 3. Make a whitebox before polishing

A whitebox is a low-detail version with the actual timing, words, important shapes and movement. A static contact sheet cannot prove that a transition works.

For each shot, write: start/end time, visible subject, camera/composition, transition, project fact and evidence. Then produce a continuous silent rough cut and a board with one actual frame at each second. A one-second still represents the start of that second; inspect the continuous sequence for shorter actions.

If you already have head-turn, laptop-work and floating clips, put them in the rough cut from the start. Do not promise their inclusion while showing only a still. Approve the rough cut before spending time on shadows and typography.

## 4. Inventory real media and exact time

Keep an unchanged source directory and a new output per revision. Record source hash, dimensions, frame rate and decoded frame count. A generation interface's “6 seconds” is not an exact editing contract: the personal T03 had 142 source frames at 24 fps. The edit used those frames in order and held the final source frame for two more frames to fill a six-second slot.

For a local inspection, FFmpeg's input report and a full decode are useful:

```sh
ffmpeg -hide_banner -xerror -i owned-main.mp4 -map 0:v:0 -an -f null - -progress pipe:1
```

If extracting proxy frames, preserve source order and the final index. White backgrounds help composition, but are not transparency; an overlapping video rectangle can still cover another object.

## 5. Make the actor and diagram share a cause

Avoid running three unrelated animations on top of each other. Give every movement a purpose:

- A gaze turns toward the relevant object before a label activates.
- A scan reveals evidence before the conclusion changes color.
- The chosen branch leaves its diagram slot and travels beside the real laptop.
- The path card becomes a repair tool at a fixed screen position; the next shot starts with that tool in the same place.
- A copy of the output travels into the next graph while the original remains in its directory.
- Human review remains visibly pending when no approval exists.

In the actual personal film these were manual keyframe anchors, not automatic motion capture or new character animation. Inspect a few real source frames, write the anchor coordinates, interpolate between them and check the result. If a badge covers a face or hand, adjust the offset, not the underlying person's identity.

For example, with normalized time `u`, a cubic path is:

```text
P(u) = (1-u)^3 A + 3(1-u)^2 u B + 3(1-u)u^2 C + u^3 D
```

Use the same final `D` and next-shot starting position for a match cut. Keep only the causal links a viewer needs; an abandoned dangling line is distracting.

## 6. Render the downloadable practice film

The personal implementation used Node + Sharp + FFmpeg. The public example uses the same rendering approach with original vector geometry, rather than redistributing the personal avatar or generator clips.

Requirements: Node 20.9+, npm, local FFmpeg with an H.264 encoder. From the repository:

```sh
cd examples/silent-film
npm ci
node render.cjs --output output-v1
```

`FFMPEG` can name your executable if it is not on PATH. PowerShell example:

```powershell
$env:FFMPEG = 'D:/Tools/ffmpeg/bin/ffmpeg.exe'
node render.cjs --output output-v1
```

The output directory must not already exist. You get `film.mp4`, `poster.png`, `contact.png` and `render.json`. Default: 30 seconds, 24 fps, 1080×1350, no audio. It renders one SVG/PNG at a time and pipes it into FFmpeg; it does not retain a full raw sequence in memory. See [scene.cjs](../../examples/silent-film/scene.cjs) and [render.cjs](../../examples/silent-film/render.cjs).

Edit labels without editing code:

```sh
node render.cjs --output output-v2 --name "Alex." --role "AI Integration & Automation" --location "Your city"
```

For a quick **compressed full-story preview**, use `--seconds 6 --width 432 --height 540`. This rescales all seven beats into six seconds; it does not trim the first six seconds or preserve original footage speed. Use the 30-second default for pacing review.

The generated actor is an obvious teaching placeholder. To use actual footage, locally extract your owned source frames and replace the SVG actor with an embedded image or Sharp composite. Preserve your source mapping and validate the endpoints. Follow the website guide's media preparation principles; the sample renderer does not import arbitrary personal folders or operate a video-generation account.

## 7. Check the encoded file, not only the scene code

```sh
ffmpeg -hide_banner -xerror -i output-v1/film.mp4 -f null - -progress pipe:1
```

Check duration, actual frame count and absence of `Audio:` streams. `-an` removes an audio stream; a silent track is still a track. For web delivery the renderer uses H.264, `yuv420p` and `+faststart`.

Inspect the encoded video at full size and at about 390 px wide. Check the first frame, every second and both sides of each cut. Do the eyes lead to the right object? Does the badge remain beside the laptop? Does a checkmark appear only after the corresponding result? Is the CTA visible long enough?

Pixel differences can show that a region moves or a card relocated. They cannot prove the story is interesting, that a model reasoned correctly, or that a recruiter will contact you. If a held source frame has animated overlays, compare an uncovered actor region rather than expecting the entire frame to be identical.

## 8. Keep the useful failures

| Mistake | Revision |
|---|---|
| Too many paragraphs to read silently | Short action words plus a visual flow; keep detail in the accompanying post |
| Failure becomes the whole story | Spend most time on diagnosis, judgment, repair and verified handover |
| Actor is merely decoration | Tie gaze, device and movement to the selected node and output |
| A line keeps pointing at an abandoned card slot | Fade the old branch and add a short laptop leader |
| Full-frame equality test rejects a valid held character | Separate source-frame hold from animated overlays |
| “Human review” looks approved by default | Leave it grey/pending unless a real approval is recorded |
| Mechanical tests pass but the film feels weak | Ask a person what they remember and what they would click next |

## 9. Version and hand over

Keep the source, run evidence, accepted copy and media versions separately. Freeze the actual film SHA-256 and the public package manifest. A new edit gets a new version; a previous acceptance applies only to its bound artifact.

Have the owner review the finished film and post. Publishing a GitHub tutorial, uploading a personal film and sending a LinkedIn post are separate actions. The [checklist](checklist.md) helps make that review concrete.
