# article-to-visual-cards

把已有长文、技术博客、商业/公司分析、观点评论、访谈播客、论文解读、新闻事件或产品教程，改编成一组简明、可分享的**视觉卡片 / 理解组图**。

这是一个 **harness 无关的 Agent Skill**：只要当前 harness 支持以 `SKILL.md` 描述的 Skills，就可以加载使用。仓库附带一个完整的 **super-agent** 实战示例。

> 命名说明：早期名为 `article-to-tutorial-cards`，现已更名为 `article-to-visual-cards`；旧的中文触发话术仍然保留。

## 为什么做这个 Skill

很多“文章转图”结果只是把原文按段落拆成多页，再套上“标题 + 框框 + 注解 + 金句”的固定模板。看起来像图册，实际上没有帮助读者理解文章。

这个 Skill 的目标不是“把文章拆页”，而是：

1. **先理解，再排版**：每页先确定要回答的问题、要解释的关系，再选择版式。
2. **图要解释关系**：时间轴、分叉图、状态图、对照表、架构图、威胁链等，必须能替代一段解释；不为凑图硬画。
3. **图文必须一致**：写“后续事件不经过 Router”，图中就必须画出绕过 Router 的路径。
4. **拒绝模板化**：允许纯文字页、表格页、引用页、无图页；不强制每页都有框框、注解或金句。
5. **拒绝 AI 金句**：不默认添加“总结条/金句条”；只保留提供新判断、边界或行动建议的内容。
6. **交付前硬验收**：逐页目视检查 + 评分表；低于 9.0/10 或出现阻断项必须返工。

## 它不是什么

- 不是文字摘要工具：只做摘要、单张装饰插画、完整网页文章或交互应用时不适用。
- 不是固定页数模板：页数由内容决定，不设固定 8 页/12 页上限。
- 不是“校验脚本通过就交付”：脚本只查形式，内容完整性和视觉质量仍需逐页检查。

## 核心能力

- **文章类型 Profile**：技术架构/工程方案、商业/公司分析、观点/评论/Essay、访谈/播客、论文/研究解读、新闻/事件梳理、教程/产品使用。
- **默认竖版模板**：1080×1440 HTML/CSS + SVG，可编辑源稿与逐页 PNG。
- **自动适配**：Agent 根据文章语言、类型和内容自动选择版式、尺寸、页码/图号规则；用户无需手动配置。
- **形式校验脚本**：检查页码、章节序号、图号重复/缺失、PNG 数量与尺寸。
- **交付验收**：逐页目视检查、图文一致性、并列数量自检、去冗余、评分表与返工门槛。

## 安装：把一句话发给你的 Agent

不需要自己找 skills 目录，也不需要手动配置。把下面这句话直接发给你的 Agent：

> 请从 https://github.com/Ryze-T/article-to-visual-cards 安装 `article-to-visual-cards` Skill：自行识别当前 harness 的 Skills 目录，把仓库里的 `article-to-visual-cards/` 目录复制过去，核对 `SKILL.md`、references 和脚本完整，并告诉我安装路径；如果当前会话不会热刷新 Skills 列表，请提示我新开会话验证。

不同 harness 的 Skills 目录约定不同，Agent 会自行判断当前环境应该放在哪里。

Skills 列表通常在会话启动时加载；如果 Agent 提示当前会话暂时识别不到新 Skill，新开一个会话即可，不需要重复安装。

English one-liner:

> Install the `article-to-visual-cards` skill from https://github.com/Ryze-T/article-to-visual-cards: detect the current harness's skills directory, copy the `article-to-visual-cards/` folder there, verify `SKILL.md`, references, and scripts are complete, report the installed path, and tell me to start a new session if the current session cannot hot-load new skills.

## 使用

### 触发话术

任选一种：

- 根据这篇文章快速生成理解组图：`<文章链接>`
- 快速生成组图：`<文章链接>`
- 把这篇长文做成教程图：`<文章链接>`
- 按这个风格做一组图解：`<文章链接>`
- 把文章做成卡片：`<文章链接>`
- article to visual cards

### 工作流程

1. 读取原文并保存到 `source/source.md`，记录作者、原文链接与转载来源。
2. 选择文章类型 Profile，列知识覆盖清单。
3. 在 `storyboard.md` 中写清每页要回答的问题、关键关系、图的节点/箭头方向和版式理由。
4. 用 HTML/CSS + SVG 生成可编辑源稿 `pages/*.html` 与 `styles.css`。
5. 渲染逐页 PNG（默认 1080×1440）。
6. 运行校验脚本检查形式规则。
7. 逐页打开 PNG 做目视检查，填写评分表；低于阈值或存在阻断项必须返工。

### 输出结构

```text
<deck>/
├── source/source.md      # 原文存档与来源
├── storyboard.md         # 知识覆盖清单 + 逐页分镜 + 图号
├── deck.json             # 可选：Agent 自动生成的内部参数
├── styles.css            # 模板样式
├── pages/01-*.html ...   # 可编辑源稿
└── png/01-*.png ...      # 自动导出的成品
```

## 自动适配，无需手动配置

默认由 Agent 根据文章语言、类型和内容自动选择模板与参数：默认 1080×1440 竖版、中文图号等。

如果你用自然语言提出“横版”“不要页码”“允许无图页”“只给核心图编号”等要求，Agent 会自动调整内部参数和校验规则。你不需要编辑配置文件，也不需要手动运行校验脚本。

## 校验与复现

以下命令由 Agent 自动执行；这里列出以便人工复核或复现示例。

```bash
node article-to-visual-cards/scripts/validate-deck.mjs examples/super-agent-v2
```

预期输出：

```text
Pages: 14; PNG: 14; Figures: 14
Config: 1080x1440, pageno=true, kicker=true, figures=true, png=true, size=true
OK: checks passed for the selected template rules.
```

重新渲染示例 PNG（需要本机安装 Chrome）：

```bash
CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
BASE='examples/super-agent-v2'
for f in "$BASE"/pages/*.html; do
  n=$(basename "$f" .html)
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
    --window-size=1080,1440 --force-device-scale-factor=1 \
    --screenshot="$BASE/png/$n.png" "file://$f" >/dev/null 2>&1
done
```

## 示例：super-agent 理解组图

示例位于 `examples/super-agent-v2/`，基于 DeepSeek Harness 团队《Super-agent 设计探索：迈向更自主的 Agent 系统》整理。

- 14 页，14 张 1080×1440 PNG，14 个图号
- 30 项知识点覆盖
- 混合版式：表格页、架构图页、流程图页、时间线页、图表页
- `.takeaway` 金句条数量：0
- 评分：9.5 / 10（内容完整 2.0、可读性 1.5、图解释力与准确性 2.0、视觉一致性 2.0、来源与边界 2.0）
- 校验通过，无阻断项

### 示例图片

**封面**

<img src="examples/super-agent-v2/png/01-cover.png" width="520" alt="super-agent v2 封面">

**第 5 页：后续事件直通 Worker，绕过 Router**

<img src="examples/super-agent-v2/png/05-routing-bypass.png" width="520" alt="后续事件直通 Worker，绕过 Router">

**第 11 页：Router 批处理实验**

<img src="examples/super-agent-v2/png/11-experiment-batching.png" width="520" alt="Router 批处理实验">

**第 12 页：恰好三个开放问题**

<img src="examples/super-agent-v2/png/12-open-questions.png" width="520" alt="三个开放问题">

更多页面见 `examples/super-agent-v2/png/`，分镜与验收记录见：

- `examples/super-agent-v2/storyboard.md`
- `examples/super-agent-v2/review.md`

## 仓库结构

```text
.
├── README.md
├── article-to-visual-cards/        # Skill 本体
│   ├── SKILL.md
│   ├── scripts/validate-deck.mjs
│   └── references/
│       ├── article-profiles.md
│       └── html-vertical-deck.md
└── examples/
    └── super-agent-v2/             # 实战示例
        ├── source/source.md
        ├── storyboard.md
        ├── review.md
        ├── deck.json
        ├── styles.css
        ├── pages/
        └── png/
```

## 设计原则与反模式

**应该做：**

- 先写清每页要回答的问题和关键关系，再选版式。
- 用图解释因果、时序、对比、状态、取舍或结构。
- 保留关键反例、实验条件、单位、比较基线和测量边界。
- 区分“已实现 / 默认开启 / 仅原型 / 仍设想”。
- 逐页检查裁切、重叠、缺字、箭头压线、编号跳号。

**不要做：**

- 把全文按段落切页后套同一模板。
- 每页固定“标题 + 框框 + 注解 + 金句”。
- 用装饰图或通用箭头图冒充解释图。
- 文字说不经过某组件，图里却仍然经过。
- 写“三个问题”却放四个并列框。
- 用金句条复述标题或小标题。

## 局限

- 需要本机有 Chrome/Chromium 才能批量导出 PNG；没有渲染器时只能交付源稿并说明未导出 PNG。
- 原文不可访问时只能使用公开转载或用户补充材料；不能凭空补齐论证链。
- 评分为自评，不等同于外部客观评分；仍需人工逐页目视检查。
- 这是 harness 无关的 Agent Skill；具体 Skills 目录、加载方式和工具权限由当前 harness 决定。

## English Overview

**article-to-visual-cards** is a harness-agnostic Agent Skill that turns long-form articles into a set of shareable visual cards / understanding decks.

It focuses on comprehension rather than template-filling:

- content-first layouts (tables, diagrams, timelines, charts, text pages are all allowed);
- diagrams must explain relationships and match the text;
- no mandatory "golden quote" bars on every page;
- validation script for numbering, figure captions, PNG count and size;
- mandatory page-by-page visual review and a 10-point scoring gate.

Install by sending your agent one sentence:

> Install the `article-to-visual-cards` skill from https://github.com/Ryze-T/article-to-visual-cards: detect the current harness's skills directory, copy the `article-to-visual-cards/` folder there, verify `SKILL.md`, references, and scripts are complete, report the installed path, and tell me to start a new session if the current session cannot hot-load new skills.

Then ask:

> 根据这篇文章快速生成理解组图：<article-url>

See `examples/super-agent-v2/` for a complete 14-page example.
