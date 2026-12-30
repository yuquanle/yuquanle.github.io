# 乐雨泉个人主页的协作说明

面向今后用 Codex 维护主页的开发者。开始时先读 [MAINTENANCE.md](MAINTENANCE.md) 和 [AUDIT.md](AUDIT.md)，确认本次涉及哪些事实和文件。

## 目录和工作方式

- 本目录是可独立维护的 Jekyll 根目录。上级目录的原始 ZIP 保留不动，`work/` 是核对资料和测试工具，`checks/` 存放本地截图，二者不属于发布源码。
- `index.html` 组合单页，`_layouts/default.html` 管理页面骨架，`_includes/` 管理导航、个人信息、简介、论文和访客区。保留经典 AcadHomepage 左栏、单页结构、英文正文和克制的蓝色链接。
- 数据均为 UTF-8 JSON，Jekyll 原生读取。新增论文只在 `_data/publications.json` 增加一条，逐个录入完整作者和标记，保留原序。以公开原文或本人提供的明确贡献标记为准，通讯身份不可依据署名位置判断。没有确证的资源或引用字段留空或省略，并在核查记录中注明。
- 新增动态写入 `_data/news.json`，使用 YYYY-MM。修改身份和联系方式用 `_data/profile.json`，按优先顺序填写 emails 数组，长简介用 `_includes/intro.html`。荣誉、教育、工作、报告、审稿、竞赛、专利在 `_data/academic.json`。
- 论文图放在 `assets/images/publications/`，填写 image、image_alt、image_source、image_credit，检查 Latest、First Author 和 Corresponding Author 的缩略图和大图。All 只保留紧凑文字。论文详情或会议议程放在标题链接，操作区按需提供 Paper、Code、Project、BibTeX。Paper 优先直达 PDF，其次打开论文详情。缺少官方入口时保留灰色不可点击的 Paper 状态，不制造虚假链接。Project 只用于独立项目页。保留摘要数据，默认隐藏全部 Abstract 按钮。不要将别的论文的框架图移用到此处。
- 样式位于 `assets/css/main.css`，排序和 BibTeX 位于 `assets/js/core.mjs`，展示位于 `publications.mjs`。统计数据适配器 `visitors.mjs` 和绘图 `globe.mjs` 分离。仅正式站向已授权的 Cloudflare Worker 上报无正文访问请求。本地预览、自动化测试不得写入正式统计。禁止提交任何 Wrangler 凭据或本地配置。快照由 GitHub Actions 自动刷新，发布时先同步 main，避免覆盖远端较新的 _data/visitors.json。不要手填统计值。

## 每次更新后

1. 双击 `start-preview.cmd` 或运行 `py -3 tools/preview.py`。打开 [本地预览](http://localhost:4186/)。
2. 运行 `py -3 tools/verify.py`、`node --test tests/*.test.mjs` 和 `python tools/check_external_links.py`。改交互或样式时运行 `py -3 tests/browser.py` 并检查截图。统计改动另运行 `py -3 tests/visitors-browser.py`，线上只读验收用 `py -3 tests/browser.py --live`。新语法超出本地预览器支持范围时同步更新预览器或用 `tools/jekyll-build.ps1` 验证。
3. 检查最新五篇、年份、作者角色、无效链接、深浅色和移动端，说明未确认事项。新增内容无须维护任何固定计数。
4. 默认只更新本地预览。将来收到明确发布任务后，核对仓库和分支、先在本地构建，再按维护文档走已有 main 分支的 Pages 自动构建。不要把原 ZIP、检查目录、测试依赖或整套预览目录嵌套提交到仓库。
