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
| 访客统计和地图 | `_includes/visitors.html`、`assets/js/visitors.mjs`、`globe.mjs`、`assets/data/` |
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

在本项目目录运行以下命令。前两项只需 Python，全部逻辑测试需 Node 24 或更新版本，使用内置 SQLite。

```powershell
py -3 -X utf8 tools/preview.py --check
py -3 -X utf8 tools/verify.py
node --test tests/*.test.mjs
```

可运行 `python tools/check_external_links.py --output ../checks/external-links.txt` 检查论文、图片、代码和个人资料链接。部分出版方会限制自动请求，报告会保留状态，`--strict` 适合在网络稳定时用于 CI。

如有 TeX Live，可运行 `node tests/bibtex.mjs`，它将在临时目录中用 BibTeX 编译所有可用引用。

首次迁移可加 `--archive ../yuquanle.github.io-main.zip` 对照原始 25 条，新增论文后请使用常规检查。浏览器回归测试使用本机 Chrome 和 Python Playwright，需先启动预览。在本工作空间可直接用已有的独立测试依赖。

```powershell
$env:PYTHONPATH = (Resolve-Path ../work/testlib).Path
py -3 -X utf8 tests/browser.py
py -3 -X utf8 tests/visitors-browser.py
py -3 -X utf8 tests/snapshot.py
```

在有 Ruby 和 Bundler 的电脑上，可以运行 `powershell -ExecutionPolicy Bypass -File tools/jekyll-build.ps1` 执行真实 Jekyll 构建。当前开发机没有 Ruby、Bundler 或 Jekyll，因此本次未执行该命令。

在其他工作空间可用 `py -3 -m pip install playwright` 安装测试依赖，然后直接运行 tests/browser.py。用 `--port 4187` 指定其他端口，`--output 路径` 指定截图位置。默认输出在上级 checks 目录。测试会在浏览器内临时注入额外新闻，项目的新闻数据不变。回归案例使用 BCTH、TPVEPR 和 2024 年法律论文等真实条目，若删除样本，需同步调整测试用例。

## GitHub Pages 发布和验收

本地预览器覆盖当前页面所用的 include、for、变量、join、escape 和 jsonify。它不生成 sitemap，不执行 Ruby 插件，也不验证 GitHub Pages 的实际构建。正式构建以 GitHub Pages 的结果为准。

1. 检查 [核查清单](AUDIT.md)，确认要发布的改动。生成的报告和截图保留在上级 checks 目录。发布前运行 `git ls-files checks`，输出应为空。不要向 Git 提交 wrangler.json、.wrangler、账号配置、密钥和测试数据库。
2. 可在装有 Ruby 和 Bundler 的本地环境运行 `bundle install` 和 `bundle exec jekyll build --trace`，然后 `bundle exec jekyll serve --port 4187` 复测。检查根路径、about 历史重定向、sitemap、移动端和模块脚本 MIME 类型。
3. 未来确认发布时，先取远程 main 最新副本并和本地内容比较。将本目录的站点文件放在仓库根，保留原 MIT LICENSE 和站点验证标签。旧版 `_pages/about.md` 已被根目录 index.html 取代，两者都指向 /，不可同时启用。核对旧版模板、样式、爬虫和辅助文件，避免误覆盖远端新增内容。只提交经确认的源码差异。
4. 当前仓库公开的 [Actions 记录](https://github.com/yuquanle/yuquanle.github.io/actions) 显示 main 分支的 pages build and deployment。发布前在 Settings → Pages 核对实际来源为 main 的根目录或既有等效流程。确认后按原流程合入 main，等待 Pages 自动构建，在 Actions 查看结果，最后检查线上 URL 和缓存。无需另设托管或添加部署密钥。参见 [GitHub Pages 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

发布后运行 `py -3 -X utf8 tests/browser.py --live`，用四种视口只读检查正式站，截图放到上级 checks/live 目录。测试不会上报访问。检查两份旧的 checks/external-links-*.txt 和演示 JSON 路径均返回 404。正式网址为 [yuquanle.github.io](https://yuquanle.github.io/)。

## 访客统计

GitHub Pages 继续托管主页。Cloudflare 免费版只处理访客统计。配置入口是 `_config.yml` 中的 `visitor_endpoint`。留空后停止统计请求。若永久关闭统计，同时在 Cloudflare 停用该 Worker。

- 只有正式主页在前台连续可见 1.5 秒后才开始计数。先用 GET 选出能返回有效数据的入口。主入口不通或慢于 900 毫秒时，如果配置了备用入口 `visitor_backup`，会并行尝试备用入口。读取失败不写冷却时间，页面仍打开时最多尝试三轮，断网后恢复连接也能触发重试。选定可用地址后只发一次无正文的 POST，不向两条线路同时上报。若写入请求已发出但响应丢失，无法断定服务器是否已计数，为防止重复不自动重发。浏览器在本地保存 30 分钟的过期时间，不生成设备 ID。重复刷新通常只记一次。用户禁用本地存储时去重可能失效。已开启 DNT、GPC、自动化浏览器、嵌入框架、本地预览和其他项目子路径均不计数。
- 统计口径为记录到的访问次数，无法精确识别独立访客。Cloudflare 处理网络连接并提供国家或地区代码，统计应用不读取或保存原始 IP、设备信息、访问路径或个人身份。工作人员不要开启请求日志。只读 GET 返回总数、最近更新的 UTC 日期和地区计数。未知地区仅计入总数。
- 地球仪接近视口时才加载。光点是 Natural Earth 地图标签的近似位置。区域标签缺失时只计入统计，不绘制虚假光点。页面直接包含最近一次有效汇总和对应的地区坐标，即使外部接口完全不通，也能显示带有 UTC 快照时间的统计与光点。实时数据有效且未回退时自动替换快照。实时与快照均不可用时才显示暂时不可用。
- Worker 限定写请求来源为正式主页，检查请求路径和载荷。每个 Cloudflare 边缘节点每分钟限约 45 次写入请求。数据库用一条原子 SQL 将每日有效计数限制在 25,000 次，按 UTC 自然日复位。读请求通常缓存 5 分钟，空数据缓存 15 秒。D1 只有一行，按地区累加数字，不按访问添加历史记录。
- 防护可降低误计和数据库消耗，无法消除恶意请求，也不保证唯一性或可用性。请求到达 Worker 即可能消耗请求额度。超限、禁用脚本或网络拦截会少计。检查 [Workers 免费额度](https://developers.cloudflare.com/workers/platform/pricing/) 和 [D1 免费额度](https://developers.cloudflare.com/d1/platform/pricing/)，不自动开通付费服务。
- 修改主页内容无需重新发布 Worker。仅修改统计后端时才需在 Cloudflare 官方 Wrangler 中使用已授权账号。源文件为 `tools/visitors/worker.mjs`，表结构为 `schema.sql`。把同目录的 `wrangler.example.json` 复制为本地 `wrangler.json`，填写已有 D1 数据库的 ID，保留原库和绑定。仅初次建库需执行初始化，不能用测试数据覆盖生产数据。

```powershell
wrangler d1 list
wrangler deploy --dry-run --config tools/visitors/wrangler.json
# 只在获准上线统计后端时运行下一条
wrangler deploy --config tools/visitors/wrangler.json
```

仅用 GET 核对统计接口。禁止使用真实 POST 做压测。测试使用 `tests/visitors-worker.test.mjs` 中的内存 SQLite 或 Wrangler 本地模式。开启浏览器的自动化测试使用 `tests/visitors-browser.py`，它拦截全部网络请求并在隔离环境内模拟正常、限流、错误数据、断网和超时。

### 备用统计入口

`visitor_backup` 为空时只使用主入口。网络恢复后，已打开的访客区会重试失败的读取，浏览器的隐私选择仍然有效。备用入口必须指向同一计数器，不要接入第二套独立统计。

1. `tools/visitors/relay/` 是可选的 Cloudflare Pages Function，仅处理 `/views`。通过服务绑定 `COUNTER` 调用原有 Worker，沿用同一个 D1 数据库、全站写入限制和隐私检查。主页继续使用 GitHub Pages。此接口也消耗免费请求额度，不能保证所有网络可用。
2. 仅在已获准发布备用入口且 Cloudflare 已授予 `pages:write` 时操作。复制该子目录的 `wrangler.example.json` 为同目录的 `wrangler.json`，核对服务名和账号。用 Wrangler 在该目录创建或选用本人控制的 Pages 项目，再运行 `wrangler pages deploy --branch main`。不要提交本地配置或上传主页内容。
3. 用 GET 验证实际签发的生产域名、跨域响应头和汇总数据。只在验证后将完整 HTTPS 地址（含 `/views`）填入 `_config.yml` 的 `visitor_backup`，按常规流程发布到 GitHub。分别检查主入口不通和两个入口都不通的场景。停用前先清空该字段并确认主页发布完成。

## 自动更新访客快照

`_data/visitors.json` 来源为正式接口的公开汇总，由 `.github/workflows/visitors.yml` 每 4 小时检查一次，实际时间受 GitHub 调度影响。只在统计内容变化时提交并显式请求 GitHub Pages 重建。发布仍由 main 分支根目录的 Jekyll 负责。脚本拒绝非法数据、未来日期和计数倒退。快照标注的 UTC 时间是上次保存时间，Last updated 是最近一次计数的日期。

- 在仓库 Actions 的 Refresh visitor snapshot 中选择 Run workflow 可以手动刷新并请求重建。工作流只使用 GitHub 提供的短期授权，无需个人令牌。长期无提交的公开仓库可能暂停定时任务，届时在 Actions 重新启用。
- 本地手工执行 `py -3 -X utf8 tools/visitors/snapshot.py` 只获取汇总，不会上报访问。正式发布前先同步远程 main。快照可能已经由机器人更新，不要用更旧的本地文件覆盖它。
- 如果上报网络长期无法访问统计服务，快照仅帮助显示，无法恢复没有送达的访问次数。浏览器测试应分别检查断网快照、恢复实时数据、重复刷新和受限网络。
