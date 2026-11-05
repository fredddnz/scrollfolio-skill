# Bring your own character and clips

No personal media is bundled. The CSS character is a fictional placeholder.

Useful inputs are a front-facing image, a short consistent intro clip, a main 16:9 transition sequence, and an optional quiet ending. Use the same character, clothes, lighting, camera and background across neighboring clips. Ask a generator to preserve readable silhouette and stable hands/laptop geometry; do not put long text inside generated video.

Example original direction, to adapt only after choosing a tool and confirming its cost:

> One continuous shot on a clean background. Keep the same stylized character and a fixed camera. Start from the supplied first frame, move through one clear action, and finish exactly in the supplied end-frame composition. Keep face, glasses, clothing and proportions consistent. No extra hands, warped laptop, text changes, camera cut or new objects.

For gaze replay, inspect the real clip and record timestamp values for front/left/right/up/down in `media.gaze`. Omit any pose the clip does not contain. A mouse-dependent layout offset is not a newly rendered head pose; describe the behavior accurately.

Extract frame atlases from the final joined main clip. Original files stay outside the generated atlas directory. The extraction helper uses local CPU only; it does not call a model, upload a file or charge an API. It requires Pillow and an explicit/local FFmpeg executable. For large clips, reduce width/fps deliberately and inspect the visual tradeoff.

Before a public launch, check media provenance, real project evidence and a CV copy intended for publication. The generator's output permission, brand logos, research imagery and employer assets are separate questions from the starter's MIT code license.
