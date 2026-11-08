# 网站详细教程：把脑中的个人主页变成可用作品

[教程入口](README.zh.md) · [English](website.en.md)

## 1．先定义别人打开后要做什么

本项目的目标是“一眼记住Frederick，然后愿意打开作品证据”。先写下受众、希望对方采取的动作、约束和不做的事。本例的约束是白底、同一人物、英文内容、能够快速阅读。

把“很酷”改成能检查的条件：首屏能找到姓名、方向和位置；动画失败仍能看作品和联系；向下滚前进、向上滚倒退；项目回答问题、个人贡献、证据和限制；手机必须真的显示画面。

存成`intent.md`，用[提示词](prompts.md)让AI先提小方案。先确认方向，不要第一次就要求整个网站一次到位。

## 2．先跑通默认模板

基础网站只需Python 3.10+和浏览器，Node用于运行仓库测试，不是网站运行依赖。在下载解压的仓库根目录执行：

```sh
python skills/scrollfolio-studio/scripts/scaffold.py --output ../my-scrollfolio
python -m http.server 8000 --bind 127.0.0.1 --directory ../my-scrollfolio
```

打开`http://127.0.0.1:8000`。先看默认虚构人物、三个文件夹；点开项目，按Escape关闭，试Motion off。窗口里的命令会一直运行，停止时按Ctrl+C。只服务生成目录，不把整个工作区开成HTTP目录。

Windows找不到`python`时，改用你已安装的Python完整路径或启动器。不要照抄别人的用户名目录。输出目录非空会被拒绝，另起一个版本名即可，不需要删除旧文件。

## 3．先改内容，再加视频

打开生成目录的`profile.json`。先修改name、headline、summary和一个项目；虚构内容未替换完前保留`example: true`。

每个项目至少写：

- `question`：解决什么具体问题。
- `contribution`：你实际做了什么，团队成果里你的部分是什么。
- `steps`：输入、处理、检查和人工决定。
- `evidence`：案例说明或实际运行记录，不能混用。
- `limitation`：尚未证明什么。
- `url`：真实可访问的来源，没有就用`null`。

可选的`image`、`imageAlt`、`imageCredit`用于你有权公开的图片。文字通过`textContent`显示。仍需检查整份JSON，不能放密钥、内部聊天、客户信息或本地CV路径。CV应另做一份确认可公开的副本。

## 4．素材要连成状态，不是凑三段视频

`intro`用于首屏和可选的转头姿态；`main`是介绍→电脑工作→腾空→结束的连续主线；`outro`是可选收尾，缺省时保留主片末帧；`poster`保证刚打开／静态模式就有画面；`frames`是手机图片帧清单。

如果要生成自己的角色：先确认基准图，再确认姿态和首尾构图，稳定服装、贴纸、道具、灯光、背景与镜头。每条先限制一个清楚动作。把原片留档，比对衔接点后再组合，不把平台显示“6秒”直接当成精确144帧。

你可以在自己有权使用的生成工具里制作，当前价格、额度、上传和素材许可要另行确认。这不是必须步骤；下载模板用CSS示例人物就能开始。仓库不会替你上传、扣积分或承诺平台免费。

在生成网站的`assets/`放入素材，然后配置：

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

转头时间只是配置示例，必须看你的实际片子后填写。单张图不会自动生成上下左右动作。没有姿态样本时，只有占位人物／轻微视差响应。

## 5．理解滚动控制，再调整速度

核心关系：`进度=scrollY/滚动行程`，限制在0到1；`目标时间=进度×片长`，上限是最后有效帧的时间。这个模板默认四个视口的滚动行程再加一个末尾视口，不要求每秒视频都配一屏。

页面越长，同样一次滚轮推进越慢。先使用自然滚动，不要拦截所有wheel或touchmove去加速。调节行程后实际观看。`requestAnimationFrame`平滑接近目标，主片仍然暂停，不调用play自动前进。

请求到的时间和屏幕真正显示的帧不是一回事。视频准备好、没有正在seek时再修改`currentTime`；有条件时用实际呈现时间驱动文案。参看[MDN说明](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/currentTime)和[实际控制器](../../skills/scrollfolio-studio/assets/starter/app.mjs)。一个主控制器管理三段显隐，面板打开或标签隐藏时停止背景播放，避免几套滚动逻辑相互争抢。

## 6．手机使用独立图片帧路径

真实项目中，桌面正常后iPhone仍曾只显示部分动画。`muted`、`playsInline`、`preload`要设置，但它们不是“手机滚动seek一定正常”的证明。

安装到自己的Python环境后，用本地FFmpeg提取：

```sh
python -m pip install Pillow
python skills/scrollfolio-studio/scripts/build_frames.py --input ../my-scrollfolio/assets/main.mp4 --output ../my-scrollfolio/assets/story-frames --ffmpeg /path/to/ffmpeg
```

Windows的完整可执行路径有空格时加引号。默认24fps、704×396、每图集8帧，最多解码1440帧。更新素材时换一个输出目录；源文件不会被改，清单记录源SHA而不包含你的本地目录。

窄屏／粗指针设备先决定使用图集，再给主片赋src，因此主MP4不能加载也不应挡住手机主线。图集播放器最多同时请求2张、保留3个解码缓存引用；不是保证整个浏览器只占这些内存。加载失败保留最后好画面，允许重试和关闭提示。快速滚动时，以最新目标为准，不能让旧请求后来覆盖新帧。

实现位置：[frame-player](../../skills/scrollfolio-studio/assets/starter/core/frame-player.mjs)和[桌面媒体兼容层](../../skills/scrollfolio-studio/assets/starter/core/media-transport.mjs)。

## 7．照真实失败排错

| 问题 | 先查什么 | 本项目教训 |
|---|---|---|
| 滚动后人物消失 | 同一原片帧、解码是否正常，移除video层transform做对照 | 曾遇到合成层空白；本模板用布局偏移保留视差。这是具体项目的修复，不是所有浏览器都禁止transform |
| 时间变化，画面不动 | 看实际像素、seek状态和图集是否绘制 | 计时器变化不能当画面通过 |
| 加载提示盖满手机 | 检查提示是否可关闭、poster和项目是否还可用 | 失败提示不能阻塞阅读 |
| 飞行按钮／烟雾挡字 | 实际视口下比较效果与正文区域 | 先约束效果范围，再保留动效 |
| 末尾空白 | 帧率、取整、最后一张未填满图集 | 只允许最后有效索引，不能进入填充格 |
| 本地正常，上线失败 | 资源路径、类型、Range和同源条件 | 部署后需要单独验收 |

固定输入，每次只改一个变量，保留前后截图。不要凭AI说“已修复”就进入下一阶段。

## 8．把项目变成值得点开的证据

一个问题、一句个人贡献、一张图／流程、一条局限，通常比堆技能Logo更清楚。更长的实现细节放到可展开区域。正常流程旁边保留真实失败和人工判断，没有原始记录就明确是案例说明。

检查键盘、Escape、关闭后焦点、小横屏、减少动画、完全无视频和没有CV链接的情况。访客不应必须看完整段动画才能阅读履历或联系。

## 9．再做公开副本

按[清单](checklist.md)检查。桌面模拟视口与iPhone Safari真机分别记录。V9.4本人反馈两款iPhone浏览器恢复，不等于这里所有生成网站都已被真机认证。

审核准备发布的每一个文件，上传独立静态目录，保留旧版本和回退说明。不要上传整个CV／开发工作区。公开之后，真实交流和招聘反馈再据实记录，不预先填写“点赞提升”或“因此获得面试”。
