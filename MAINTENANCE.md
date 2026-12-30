# Yuquan Le 个人主页维护手册

## 先打开本地版

页面头部维护 canonical、Open Graph、Twitter Card、Schema.org Person、favicon 和生产站点地址。`_config.yml` 中的 `url` 和 `baseurl` 需要在更换域名或部署到子路径时同步修改。GitHub Pages 的 `jekyll-sitemap` 插件负责生成 sitemap，根目录的 `robots.txt` 已指向生产 sitemap。

在 Windows 里双击 [start-preview.cmd](start-preview.cmd)。它使用 Python 3 和标准库，默认打开 [http://localhost:4186/](http://localhost:4186/)。若同一预览已经在运行，它会复用现有服务。编辑后刷新网页即可，关闭首次启动的命令行窗口或按 Ctrl+C 可停止服务。

也可从项目根目录运行下列命令。端口被其他程序占用时可改用 4187。

```powershell
py -3 -X utf8 tools/preview.py --port 4186
```

预览器只监听本机 127.0.0.1，仅提供首页和 assets 文件，不记录访问者 IP。可从 [论文](http://localhost:4186/#publications) 和 [访客](http://localhost:4186/#visitors) 直接进入相应位置。不要直接双击 index.html，浏览器无法自行解析 Liquid。

## 文件在哪里

| 内容 | 入口 |
| --- | --- |
| 网站地址、插件、排除项 | `_config.yml` |
| 标题、搜索引擎验证、页脚 | `_layouts/default.html` |
| 首页顺序、历史地址 | `index.html` |
| 个人资料、学术链接、邮箱和头像路径 | `_data/profile.json` |
| 导航、左栏、简介 | `_includes/masthead.html`、`author-profile.html`、`intro.html` |
| 论文、新闻、其他学术栏目 | `_data/publications.json`、`news.json`、`academic.json` |
| 各主题、断点和排版 | `assets/css/main.css` |
| 导航与主题、图标与复制、论文交互 | `assets/js/site.mjs`、`ui.mjs`、`publications.mjs` |
| 排序、筛选、作者识别、BibTeX | `assets/js/core.mjs` |
| 访客演示和地图 | `_includes/visitors.html`、`assets/js/visitors.mjs`、`globe.mjs`、`assets/data/` |
| 本地预览、检查工具和测试 | `tools/`、`tests/` |
| 数据核查与缺项 | [AUDIT.md](AUDIT.md) |

本地与 Jekyll 共用一套模板和数据。数据采用 JSON，支持多行缩进、中文和 Unicode 贡献标记。对象间用英文逗号分开，最后一项后面不要加逗号。所有文件用 UTF-8 保存。

## 新增一篇论文

在 `_data/publications.json` 数组添加一个对象。以下用现有论文展示写法，请勿重复添加。

```json
{
  "id": "charge",
  "title": "Legal charge prediction via bilinear attention network",
  "authors": ["Yuquan Le", "Yuming Zhao", "Meng Chen", "Zhe Quan", "Xiaodong He", "Kenli Li"],
  "venue": "CIKM",
  "year": 2022,
  "paper_url": "https://dl.acm.org/doi/abs/10.1145/3511808.3557379",
  "pdf_url": "https://chenmengdx.github.io/papers/CIKM-22.pdf",
  "doi": "10.1145/3511808.3557379",
  "citation": {
    "booktitle": "Proceedings of the 31st ACM International Conference on Information & Knowledge Management",
    "pages": "1024--1033"
  }
}
```

- id 使用小写英文字母、数字和连字符，保持唯一。year 是主页分组年份。已知准确时间可补 date，使用 YYYY-MM 或 YYYY-MM-DD，年份要与 year 一致。同年中有日期的在先，相同日期或只有年份时保留文件顺序。新增同年无日期的最新文章就插在同年组开头。
- authors 是姓名数组。原文的 †、* 和 †,* 直接接在相应姓名后，不写 HTML。英文名、连字符和中文名自动识别。本人位列第一会自动进入 First Author。共同第一作者另记 `"co_first_author": true`，通讯作者明确记 `"corresponding_author": true`。不同出版物的上标含义可能不同，按原文核查。不确定时保留原标记，先不加角色标志。
- 标题优先链接 paper_url 指向的论文详情页。暂无详情时依次尝试已核实的会议议程 program_url、全文 pdf_url。都没有时显示纯文字标题。报告链接 video_url 可保留作记录，若配图来自报告，请将带时间戳的链接写到 image_source。
- 资源区按数据展示 Paper、Code、Project、BibTeX。Paper 优先使用 pdf_url 直接打开全文，其次使用 paper_url 进入论文详情页。只有议程时显示灰色不可点击的 Paper 状态，并通过 `Official paper link pending` 悬停提示说明状态。code_url 填代码仓库，project_url 填独立项目页。两者指向同一地址时只展示 Code。仅使用已核实的 HTTPS 链接。
- abstract 只放核实过的原摘要，缺失时省略。当前全部隐藏 Abstract 按钮，已有摘要保留在数据文件里。如需恢复，在 `_includes/publications.html` 将 `data-show-abstracts="false"` 改为 `"true"`。隐藏只影响界面，不适合存放未公开内容。
- citation 由出版方、会议或正式索引核对。会议用 booktitle，期刊用 journal，按实际情况补 volume、number、pages 和正式卷期 year。顶层 doi 只写 DOI 字符串。前端从标题、完整作者、发表信息和 DOI 自动生成引用，去除贡献上标。缺少可信信息时不要写 citation。无须另外维护 BibTeX 字符串。
- 栏目总数、年份下拉框、最新五篇和角色筛选都来自同一份数据。页面没有远程拉取论文的逻辑，浏览器不会把查询词发给第三方。

### 论文配图

在 `assets/images/publications/` 放入本人有权使用的 WebP 或 PNG 图片，建议长边约 1200 至 1800 像素。用文本描述图意，登记出处。配图有明确开放许可时同时填写 image_license 和 image_license_url，放大图下方会显示许可链接。示例来自此版本的项目预览。

```json
{
  "image": "assets/images/publications/ecai-sattcaps.webp",
  "image_alt": "SAttCaps architecture showing the fact encoder and charge prediction",
  "image_source": "https://journals.sagepub.com/doi/pdf/10.3233/FAIA200295#page=3",
  "image_credit": "ECAI 2020 · Figure 2"
}
```

Latest、First Author、Corresponding Author 共用同一张图，宽屏左图右文，手机上图下文，All 保持紧凑文字列表。没有图时省略 image，程序显示 Preview placeholder，可选 preview_label 指定短标题。换图后检查所有文字是否完整以及放大预览是否清楚。

## 更新新闻和履历

- 在 `_data/news.json` 添加类似 `{"date":"2026-11","text":"One paper was accepted at","venue":"SIGKDD 2027"}` 的记录。按月份降序，同月保持录入顺序。前五条直接显示，第六条开始自动收起。
- `_data/profile.json` 统一管理职位、姓名、单位、城市、邮箱、学术链接和头像。邮箱写入 `emails` 数组，按显示顺序排列，常用地址放在第一位。每个地址自动生成邮件链接和独立复制按钮。头像用本地路径，照片沿用竖版原比例。简介长文本与导师链接放在 `_includes/intro.html`。
- `_data/academic.json` 中 rows 的 date 可写日期、时间段或专利号。limit 为 0 表示不折叠。text 可含少量由本人维护的 HTML 链接，粘贴外部文本时先核查。栏目标识勿随意改动，历史锚点映射在 `site.mjs`。
- 主题默认跟随系统，选择 Light 或 Dark 后存储在本机浏览器的 yl-theme，选择 System 清除偏好。地球仪和主题都支持减少动态效果。

## 运行验证

在本项目目录运行以下命令。前两项只需 Python，逻辑测试需 Node 18 或更新版本。

```powershell
py -3 -X utf8 tools/preview.py --check
py -3 -X utf8 tools/verify.py
node --test tests/core.test.mjs
```

可运行 `python tools/check_external_links.py --output ../checks/external-links.txt` 检查论文、图片、代码和个人资料链接。部分出版方会限制自动请求，报告会保留状态，`--strict` 适合在网络稳定时用于 CI。

如有 TeX Live，可运行 `node tests/bibtex.mjs`，它将在临时目录中用 BibTeX 编译所有可用引用。

首次迁移可加 `--archive ../yuquanle.github.io-main.zip` 对照原始 25 条，新增论文后请使用常规检查。浏览器回归测试使用本机 Chrome 和 Python Playwright，需先启动预览。在本工作空间可直接用已有的独立测试依赖。

```powershell
$env:PYTHONPATH = (Resolve-Path ../work/testlib).Path
py -3 -X utf8 tests/browser.py
```

在有 Ruby 和 Bundler 的电脑上，可以运行 `powershell -ExecutionPolicy Bypass -File tools/jekyll-build.ps1` 执行真实 Jekyll 构建。当前开发机没有 Ruby、Bundler 或 Jekyll，因此本次未执行该命令。

在其他工作空间可用 `py -3 -m pip install playwright` 安装测试依赖，然后直接运行 tests/browser.py。用 `--port 4187` 指定其他端口，`--output 路径` 指定截图位置。默认输出在上级 checks 目录。测试会在浏览器内临时注入额外新闻，项目的新闻数据不变。回归案例使用 BCTH、TPVEPR 和 2024 年法律论文等真实条目，若删除样本，需同步调整测试用例。

## 未来正式发布

本地预览器覆盖当前页面所用的 include、for、变量、join、escape 和 jsonify。它不生成 sitemap，不执行 Ruby 插件，也不验证 GitHub Pages 的实际构建。此版本没有在远程执行任何操作。

1. 先处理 [核查清单](AUDIT.md) 中的姓名、年份、历史信息和图片授权。决定是否隐藏整个 Visitors 区，或接入经本人同意的真实汇总数据。隐藏时同时移除 index 中的 visitors 引用、导航入口和 site.mjs 中的懒加载观察器。保留演示时不可删除 Demo 提示。
2. 可在装有 Ruby 和 Bundler 的本地环境运行 `bundle install` 和 `bundle exec jekyll build --trace`，然后 `bundle exec jekyll serve --port 4187` 复测。检查根路径、about 历史重定向、sitemap、移动端和模块脚本 MIME 类型。
3. 未来确认发布时，先取远程 main 最新副本并和本地内容比较。将本目录的站点文件放在仓库根，保留原 MIT LICENSE 和站点验证标签。旧版 `_pages/about.md` 已被根目录 index.html 取代，两者都指向 /，不可同时启用。核对旧版模板、样式、爬虫和辅助文件，避免误覆盖远端新增内容。只提交经确认的源码差异。
4. 当前仓库公开的 [Actions 记录](https://github.com/yuquanle/yuquanle.github.io/actions) 显示 main 分支的 pages build and deployment。发布前在 Settings → Pages 核对实际来源为 main 的根目录或既有等效流程。确认后按原流程合入 main，等待 Pages 自动构建，在 Actions 查看结果，最后检查线上 URL 和缓存。无需另设托管或添加部署密钥。参见 [GitHub Pages 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 访客统计接口

`getVisitors()` 当前仅读取静态 visitors-demo.json。points 每项是地区代码、经度、纬度和模拟访问次数。统计适配器给出 total、unique、regions、updated 和 points。地图使用工作目录提供的 Natural Earth 110m 数据，通过 Canvas 正射投影渲染。视口接近地球仪时才加载，离开视口停止动画。

接入正式数据时应使用经过同意的粗粒度汇总接口，缺失的 unique 可设为 null。检查服务隐私说明、缓存与更新时间后再变更页面说明。不要在前端暴露密钥、原始 IP 或访客身份。
