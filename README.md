# 工位脑力社 · Office Brain Club

一款可爱治愈像素风的轻量益智游戏合集。为工作间隙设计，随时开始、随时结束，不需要挂机或连续在线。

## 游戏内容

- **数字合合乐（2048）**：键盘方向键或手机滑动操作，合并数字并刷新最佳纪录。
- **迷你数独（4×4）**：填入 1–4，让每行、每列和每个 2×2 宫格都不重复，支持检查与提示。
- **像素填填看（Nonogram）**：根据行列数字提示还原像素图案。\n- **轻松扫雷（Minesweeper）**：初级、中级、高级三种难度，支持安全首点、自动展开、插旗、计时和手机插旗模式。
- **每日脑力挑战**：每日完成像素填图即可点亮当天标记。

游戏纪录保存在当前浏览器的 localStorage 中。

当前处于内部开发阶段，版本号采用 `0.x.y`，达到稳定发布标准后再进入 `1.0.0`。\n\n## 本地运行

要求 Node.js 20+。可运行：

```bash
npm run ci
npx serve .
```

请通过本地 HTTP 服务打开，不要直接使用 `file://`。

## CI 与部署

- `.github/workflows/ci.yml`：推送、PR 和版本标签触发语法检查、单元测试与构建。
- `.github/workflows/pages.yml`：推送到 `main` 后自动部署 GitHub Pages，并将心情日记 PWA 一并发布。
- GitHub Pages 的 Build and deployment 来源应选择 **GitHub Actions**。

## 心情日记

独立的心情日记 PWA 保留在 [mood-diary/](./mood-diary/)：

https://yangzeelong.github.io/office-break-game/mood-diary/
