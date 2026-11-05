# Runtime and acceptance

`profile.json` is the content/media contract. `index.html` provides one stage and three project dialogs. `app.mjs` owns the native scroll listener, camera-like layout changes, reading panels and keyboard behavior. `core/frame-player.mjs` owns only image loading and painting; `core/media-transport.mjs` owns only the native seek fallback.

The document retains natural scrolling. Progress is scrollY / story travel, clamped to [0,1]. Main time is progress × duration, capped at the final valid frame. The story uses four viewport lengths of travel plus a final viewport. No wheel/touchmove interception is needed. The main video is never played. Intro/outro can loop while visible; reduced motion uses a poster/placeholder and readable text.

Narrow/coarse-pointer routing is chosen before the main/outro receive a source. When an atlas manifest is present, canvas painting works even with native main readyState=0. Atlas loads are bounded to two in flight and three decoded cache entries. This bounds retained references, not the browser's total memory. A failed or slow image retains the last painted frame. Retry is explicit. A first frame that has not loaded must not cover its fallback poster with a black canvas.

Default extraction uses 24fps and 704×396 frames, eight per 2×4 sheet. These are tunable defaults, not a guarantee of phone performance. The last partially filled sheet is valid; indices never enter its padding. The manifest records the sampled duration and source SHA-256, never an internal source path.

Acceptance examples:

- With no media: the fictional sample is readable, interactive and does not emit video errors.
- With owned media: down advances, up reverses; the final source frame is visible.
- Native MP4 unavailable: phone atlas still advances; show a truthful limitation if atlas also fails.
- One sheet fails: last image remains, retry loads the desired sheet, notice can be dismissed.
- Jump while loading: newest intent wins; late old responses do not paint an obsolete frame.
- Home works when the hash is already #home. Initial pageshow never rewinds a user who began scrolling.
- Dialogs use text/visual evidence, trap focus, close with Escape and return focus.
- Check 375×667, 390×844, a short landscape viewport and the actual phone when available. State precisely which were tested.
- Missing CV/code links stay hidden. Supplied URLs cannot execute javascript.

The repository tests exercise the renderer and scripts with fictional inputs. They do not replace visual review, physical-phone testing or ownership review of user-added media.
