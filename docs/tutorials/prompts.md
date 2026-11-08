# Prompts you can adapt / 可复制提示词

[English home](README.md) · [中文入口](README.zh.md)

These prompts are instructions for your own agent, not executable commands or permission for paid generation, upload or publication. Replace bracketed fields; no result is guaranteed from wording alone.

## A. Clarify intent / 先确认意图

```text
I am building a portfolio for [audience]. Their next action should be [action].
Read the existing files I supply before proposing another project.
My constraints are [background, language, media, budget, devices].
Help me write intent.md: problem, audience, desired result, scope, non-goals,
available evidence and unknowns. Resolve facts from files first.
Show the smallest design slice that can reveal whether you understood me.
Do not invent experience or treat a concept image as a working screenshot.
```

中文：我的受众是___，希望对方下一步___。先读已有材料，写清问题、结果、约束和不做的事；先给能看出理解是否正确的小切片，不要直接重做整个网站。

## B. Inspect a real clip / 先检查实际素材

```text
Preserve the original clip. Inspect its actual dimensions, duration, frame rate
and decoded frame count. Show representative source frames and start/end poses.
Plan the output-frame mapping and any final hold explicitly. Use a new output.
List what the clip cannot do; do not invent gaze poses, automatic tracking,
transparency or a live model action it does not contain.
```

中文：保留原片，按真实帧数检查首尾和姿态。先列源帧映射与停帧，不根据平台“几秒”猜精确时长，也不要补造动作。

## C. Optional generation brief / 可选人物视频提示词

```text
Use the supplied, approved character and start/end references.
One continuous shot on a clean white stage, fixed composition and soft lighting.
Preserve the same identity, outfit, glasses, existing stickers and prop shape.
One primary action: [specific movement]. Begin at [pose], move toward [pose],
then settle at [ending composition]. Keep the complete required body/prop in frame.
No new text, new objects, extra hands, clothing changes, camera cuts or sound.
```

This is a brief, not a reliability promise. Check provider capabilities and current cost yourself, inspect the result and retain failed attempts. No account/credit workaround is taught here. 中文：限制一个主动作，稳定人设和道具；生成仍可能失败，需要实际检查。

## D. Make the motion causal / 动作服务同一任务

```text
Use the approved timing and short captions. For each shot, name the one object
the actor is looking at or affecting. Show evidence before the conclusion.
The chosen Path should leave its slot, travel beside the raised laptop and
become the next shot's repair tool at the same screen position.
Preserve the original draft. Move a copy of the checked output into the handover.
Keep human review pending unless an explicit approval exists.
Use manual anchors where needed; do not call them automatic motion capture.
Show a continuous rough cut plus actual per-second encoded frames before polish.
```

中文：每镜只回答人物正在关注或推动什么。证据先出现、结论后出现；物件跨镜保持联系。先看连续白膜与实际编码帧，再精修。

## E. Repair a visible failure / 让排错可复现

```text
Observed: [actual behavior]. Expected: [visible outcome].
Use this exact input/viewport/source version: [details].
First reproduce and save evidence. Separate source, input, controller and render
layers. Change one variable, add a focused regression check, then repeat the same
path. Verify actual pixels, not only a timestamp or an "already fixed" message.
Keep the last good version and report what was not tested.
```

中文：描述实际与预期，固定版本和输入。先复现，再定位单层、最小修改、同路复验。说明没测的设备或模型能力。

## F. Prepare a public copy / 公开前交接

```text
Prepare only the selected output/repository, not my whole workspace.
List every intended public file, ownership/attribution, evidence level and link.
Remove private source paths, keys, unapproved logs, personal CV details and
third-party assets without redistribution rights. Preserve the original files.
Provide the real test/decode results, known limits and SHA-256 of the final files.
Keep implementation complete, owner acceptance and permission to publish separate.
```

中文：逐文件审核公开副本，保留原件。测试通过、本人接受和公开发布是不同判断，不互相代替。
