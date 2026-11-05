# Validation scope

The repository includes renderer/state/link tests and black-box scaffold/extraction checks. Initial local validation used Windows, Node 24 and the bundled Python runtime, with local FFmpeg 7.1 and Pillow for extraction.

Current automated checks: 24 Node tests and 10 Python tests. Extraction tests really decode an 11-frame synthetic clip, build a partially filled final atlas, check source preservation and enforce the frame limit. Controller regressions cover loading/static fallback, an actual 48fps endpoint and holding a final native frame without an optional outro. They are not tests of a trained model.

The generated starter was separately opened in Chromium: the project dialog, four flow steps, Escape/focus return and Motion off with the CSS character were checked at 1280×720. In a 390×844 emulated viewport, its controller reported the last frame (149 of 150) from a synthetic 48fps manifest, with no native main-video source or horizontal overflow. The emulated screenshot surface did not provide a usable image, so this is a controller/layout check, not a verified mobile pixel result. Tall-viewport automation also scrolled outside the story when clicking a footer control; desktop static-mode verification was recorded separately. A physical-phone visual check with your own clips remains required.

An independent forward test followed the skill using fictional content and a generated clip. It produced a runnable site and exposed two controller defects in first-frame fallback and configurable-fps endpoints. Those failures were retained, fixed, and covered by regressions before release. Physical iPhone verification belongs to the personal V9.4 showcase and must not be inherited as blanket certification of this starter.

Recommended manual paths: first load without supplied media, placeholder response, down/up scrolling, each project, dialog Escape/focus return, Motion off/on, missing video, one missing atlas and Home when the URL is already #home. For a real portfolio, repeat with its own media on a physical phone.
