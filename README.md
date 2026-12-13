# Scrollfolio Studio

**Turn a video into a scroll-driven portfolio.** Visitors can move the story forwards and backwards, pause on a project or switch motion off. The starter includes a separate 30-second silent film you can render yourself.

**[Watch the sample film](examples/silent-film/sample/film.mp4)** · [English tutorials](docs/tutorials/README.md) · [中文教程](docs/tutorials/README.zh.md) · [Download v0.2.0 ZIP](https://github.com/fredddnz/scrollfolio-skill/archive/refs/tags/v0.2.0.zip) · [Releases](https://github.com/fredddnz/scrollfolio-skill/releases)

**My role** · [Fucheng Zheng](https://github.com/fredddnz) · Developer tools  
I directed and reviewed the AI-assisted build, turning lessons from [my portfolio](https://frederick-studio.zhengfucheng0506.chatgpt.site/) into a reusable starter, Python and FFmpeg tools and bilingual guides. The starter has its own character and assets.

**A release decision.** A trial exposed a missing first frame and an incorrect endpoint at 48 fps. I added both cases to the release checks. [Version 0.2.0](TESTING.md) passed 28 Node.js tests and 10 Python tests.

![Fictional starter preview with the original CSS example character](docs/starter-preview.png)

## Learn the complete process

| Tutorial | What it teaches |
|---|---|
| [Website — English](docs/tutorials/website.en.md) / [中文](docs/tutorials/website.zh.md) | Intent → character media → cursor and reversible scroll → evidence folders → iPhone frame path → public-copy checks |
| [Silent film — English](docs/tutorials/film.en.md) / [中文](docs/tutorials/film.zh.md) | Recruiting goal → seven shots → whitebox → manual motion anchors → short copy and diagrams → actual encoded checks |
| [Prompt recipes](docs/tutorials/prompts.md) | Clarify scope, inspect clips, guide causal movement, debug and hand over |
| [Review checklist](docs/tutorials/checklist.md) | Separate visible behavior, true project evidence, owner acceptance and publication |
| [Run the sample film](examples/silent-film/README.md) | Render an original vector-character, 30-second silent MP4 using Node/Sharp/FFmpeg |

![Original geometry-based teaching film: six moments from the workflow](examples/silent-film/sample/contact.png)

The guides explain real mistakes: a character vanishing on scroll, iPhone frames not appearing, overlapping effects, too much text and disconnected character/diagram motion. The downloadable sample is generic teaching material; it does not redistribute the personal showcase's character clips or research/customer data. You can [watch the generated practice film](examples/silent-film/sample/film.mp4) before editing the source.

## What you get

- A cursor-responsive example character; bring your own character/video when ready.
- A story that advances with scroll and reverses when scrolling back.
- Three configurable project folders with a question, contribution, visual flow and limitation.
- A phone frame-atlas path that does not require the main video to play or decode.
- Native paused-video seeking on desktop, including a same-origin fallback for hosts with no usable seek range.
- Reduced motion, keyboard dialogs, static reading, optional CV/contact links and explicit media recovery.
- Tested local scripts for scaffolding and bounded FFmpeg/Pillow frame extraction.

No runtime dependencies, API keys, paid model calls, analytics or backend. The original CSS example is fictional. No personal avatar, video, CV or research figure is bundled.

## Try the starter

Python 3.10+ and a recent browser are enough for the basic site:

```sh
git clone https://github.com/fredddnz/scrollfolio-skill.git
cd scrollfolio-skill
python skills/scrollfolio-studio/scripts/scaffold.py --output ../my-scrollfolio
python -m http.server 8000 --bind 127.0.0.1 --directory ../my-scrollfolio
```

Open `http://127.0.0.1:8000`. Serve only the generated folder. Edit its `profile.json`; replace fictional examples with verified public content. Scaffolding refuses a non-empty destination and does not discover or copy your CV.

## Use it as a skill

The installable folder is [`skills/scrollfolio-studio`](skills/scrollfolio-studio). Copy that entire folder to your tool's supported skills directory, checking first that you will not overwrite an existing skill. Codex's local skill directory is commonly `~/.codex/skills`; follow your own installation's configuration.

Then try:

> Use $scrollfolio-studio to create a portfolio in a new local folder. Keep a white background. Use my supplied character clips and public project facts. Give me project evidence panels and a mobile-safe scroll story. Show the result before any deployment.

Or load [`SKILL.md`](skills/scrollfolio-studio/SKILL.md) by its path in your existing agent. Using the skill does not grant permission to upload media, buy generation credits or publish.

## Add a real story clip

Use local FFmpeg and Pillow for extraction. These are build-time tools; the website needs neither Python nor Pillow when hosted.

```sh
python skills/scrollfolio-studio/scripts/build_frames.py \
  --input /path/to/your-owned-main.mp4 \
  --output ../my-scrollfolio/assets/story-frames \
  --ffmpeg /path/to/ffmpeg
```

Configure `media.main`, `media.intro`, `media.outro`, `media.poster` with site-relative files and `media.frames` with `assets/story-frames/manifest.json`. With a manifest, narrow/coarse-pointer devices load the image path before assigning main/outro video sources. Desktop keeps video. Bookends may autoplay muted; the main video never autoplays.

Defaults: 24fps, 704×396 frames, eight frames per sheet, a maximum of 1,440 decoded frames per extraction. The helper keeps one sheet at a time in Python and refuses to overwrite an existing output. Tune size/fps and the explicit frame limit for your media. FFmpeg network protocols are disabled. Read the [media brief](skills/scrollfolio-studio/references/media-brief.md) and [architecture notes](skills/scrollfolio-studio/references/architecture.md).

## Check it

```sh
node --test tests/*.test.mjs
python -m unittest discover -s tests -v
```

Node 20+ supports these tests. Python extraction integration tests require Pillow and a local FFmpeg, supplied via `SCROLLFOLIO_TEST_FFMPEG` or PATH; they report a skip when it is unavailable. Test inputs are fictional or generated patterns, not real resumes/research data.

The personal V9.4 site was confirmed by its owner on iPhone Safari and Chrome. That feedback is not a device certification for every website generated from this starter. The starter still needs visual review with your own clips and a physical-phone check. See [TESTING.md](TESTING.md) for the recorded validation scope.

## License and contributions

Original code and instructions: [MIT](LICENSE). The personal showcase has separate assets/terms. No React Bits component, port, tool export or template is included; see [redistribution boundaries](skills/scrollfolio-studio/references/redistribution.md).

Useful contributions include reproducible mobile failures, smaller media pipelines, accessible project evidence and clearer handover examples. Please use fictional inputs and preserve third-party attribution. See [CONTRIBUTING.md](CONTRIBUTING.md).

Real-device feedback informed the design. The release checks cover the toolkit and sample media.
