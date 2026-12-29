# HTML 竖版卡片模板规范

这是默认可用的模板之一，不是所有教程图的强制格式。其他模板/尺寸/格式沿用核心方法，只替换本文件的版式规则。

## 默认规格

- 页面：1080×1440，竖版；`pages/NN-*.html` 可编辑源稿，`png/NN-*.png` 导出图。
- 样式：`styles.css`；纸色背景、墨色文字、青绿（状态/主角色）、橙色（执行/次角色）、砖红（风险）。
- 页眉：品牌名 + 作者/团队；页脚：来源说明 + 页码 `NN / MM`。
- 内容页左上角章节序号从 `01 ·` 连续到 `MM-1 ·`；封面不编号。
- 图注：封面 `图 0.1`，第 N 页（从 1 起）使用 `图 (N-1).1`；多图用 .1/.2。
- 正文/图内标注尽量 ≥23px；密集页拆页，不靠缩小字号。

## 自动参数（Agent 内部使用）

Agent 根据内容自动在 deck 根目录写入 `deck.json`，或给校验脚本传参数；用户无需手动配置：

```json
{
  "width": 1080,
  "height": 1440,
  "requirePageNumber": true,
  "requireKicker": true,
  "requireFigures": true,
  "requirePng": true,
  "checkSize": true,
  "pageNumberClass": "pageno",
  "kickerClass": "kicker",
  "figurePattern": "(?:图|Figure|Fig\\.?)\\s*(\\d+\\.\\d+)"
}
```

非竖版卡片、无页码/无图号/无封面/无 PNG 的模板：把对应字段设为 `false`，或使用 `--no-pageno --no-kicker --no-figures --any-size --allow-missing-png`。纯文字页不强制图号时设 `requireFigures: false`。

## 版式不是固定四件套

默认模板里的 `.takeaway`、卡片和 SVG 都是可选组件，不是每页必填。按内容选择版式：纯文字/引用页可以没有图；表格页不强制加框；金句条只在提供新判断或边界时使用。无图页可将 `requireFigures` 设为 `false`，或只给核心图编号。

## 渲染与校验

- 渲染单页示例：`chrome --headless=new --disable-gpu --hide-scrollbars --window-size=1080,1440 --force-device-scale-factor=1 --screenshot=png/NN.png file:///.../pages/NN.html`。
- 校验：`node scripts/validate-deck.mjs <deck-dir>`；按模板自动参数传入。
- 复用旧页必须同步改：页码、章节序号、图号、图注；再跑校验。
