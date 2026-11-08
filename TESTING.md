# Validation scope

The repository includes renderer/state/link tests and black-box scaffold/extraction checks. Initial local validation used Windows, Node 24 and the bundled Python runtime, with local FFmpeg 7.1 and Pillow for extraction.

Current automated checks: 28 Node tests and 10 Python tests. Extraction tests really decode an 11-frame synthetic clip, build a partially filled final atlas, check source preservation and enforce the frame limit. Controller regressions cover loading/static fallback, an actual 48fps endpoint and holding a final native frame without an optional outro. Four film tests cover invalid settings, preservation of existing output, escaped labels and real short-file encoding; the encoding test also checks that shortened timelines report their actual endpoint. These are not tests of a trained model.

The generated starter was separately opened in Chromium: the project dialog, four flow steps, Escape/focus return and Motion off with the CSS character were checked at 1280×720. In a 390×844 emulated viewport, its controller reported the last frame (149 of 150) from a synthetic 48fps manifest, with no native main-video source or horizontal overflow. The emulated screenshot surface did not provide a usable image, so this is a controller/layout check, not a verified mobile pixel result. Tall-viewport automation also scrolled outside the story when clicking a footer control; desktop static-mode verification was recorded separately. A physical-phone visual check with your own clips remains required.

An independent forward test followed the skill using fictional content and a generated clip. It produced a runnable site and exposed two controller defects in first-frame fallback and configurable-fps endpoints. Those failures were retained, fixed, and covered by regressions before release. Physical iPhone verification belongs to the personal V9.4 showcase and must not be inherited as blanket certification of this starter.

Recommended manual paths: first load without supplied media, placeholder response, down/up scrolling, each project, dialog Escape/focus return, Motion off/on, missing video, one missing atlas and Home when the URL is already #home. For a real portfolio, repeat with its own media on a physical phone.

## v0.2.0 tutorial and film validation — 2026-11-08

All 28 Node and 10 Python tests passed locally, with both real FFmpeg integration paths enabled. The film test requires `SCROLLFOLIO_TEST_FFMPEG` and `SCROLLFOLIO_SHARP`; without them it explicitly skips rather than claiming an encode. The latter names a locally installed Sharp module. The example's own package was also installed with `npm ci` and rendered a separate 24-frame smoke clip without that Sharp override.

The included original sample MP4 was actually rendered and fully decoded: 30.000 seconds, 720 frames, 24 fps, 1080×1350, zero audio streams, faststart. Its six-panel contact image was viewed. The sample actor is vector geometry, not Frederick's personal media or a live AI run. Checks found and fixed a shortened-render metadata endpoint mismatch before publication. The checked-in sample metadata is for its full 30-second render.

Local Markdown links and intended public files were checked before publication. The detailed tutorial distinguishes observed personal-project failures from generic implementation, phone emulation from physical-device feedback, and structural checks from model quality. No new physical-phone or full browser walkthrough of the unchanged website starter was performed for this documentation update. Reader comprehension and recruitment outcomes remain untested.
