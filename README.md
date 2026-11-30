# 工位小岛 · Office Break Island

一款适合短暂休息时玩的轻量浏览器小游戏。每次行动几秒钟即可完成；没有音效、不要求连续在线，随时暂停，进度保存在当前浏览器。

## 开始游戏

无需安装依赖，但由于使用 ES Modules，请通过本地 HTTP 服务打开（不要直接使用 `file://` 双击打开）：

```bash
npx serve .
```

## 游戏玩法

- 🌱 种树：消耗 5 点活力，增加 8 点繁荣度和 10 经验。
- 🎣 钓鱼：消耗 4 点活力，获得贝壳和 7 经验。
- 🧹 清理海滩：消耗 3 点活力，增加繁荣度、贝壳和 6 经验。
- 🍵 喝茶：恢复 12 点活力，最多恢复到 30。
- 升级会提高等级并补充少量活力。

## 开发与验证

要求 Node.js 20+：

```bash
npm run check
npm test
npm run build
# 或一次执行全部 CI 检查
npm run ci
```

构建结果位于 `dist/`，可直接部署为静态网站。

## CI 与部署

- `.github/workflows/ci.yml`：推送、PR 和版本标签触发语法检查、单元测试、构建，并上传构建产物。
- `.github/workflows/pages.yml`：推送到 `main` 后自动部署 GitHub Pages。
- 在仓库 Settings → Pages → Build and deployment 中选择 **GitHub Actions**。

## 版本管理

本项目使用语义化版本号 `MAJOR.MINOR.PATCH`：

- `PATCH`：兼容性修复，例如 `1.0.1`。
- `MINOR`：向后兼容的新功能，例如 `1.1.0`。
- `MAJOR`：不兼容的大改动，例如 `2.0.0`。

每次发版同步更新 `package.json` 和 `CHANGELOG.md`，然后打标签：

```bash
git add .
git commit -m "feat: add island decorations"
# 更新 package.json / CHANGELOG.md 后
git add package.json CHANGELOG.md
git commit -m "chore(release): v1.1.0"
git tag -a v1.1.0 -m "Release v1.1.0"
git push origin main --tags
```

建议提交信息采用 Conventional Commits：`feat:`、`fix:`、`docs:`、`test:`、`chore:`。


## 今日心情

新增独立的心情日记 PWA，位于 [mood-diary/](./mood-diary/)。部署后可从以下地址访问：

https://yangzeelong.github.io/office-break-game/mood-diary/
