# 内容核查与发布前清单

核查日期为本机 2026-12-29。范围为本人提供的 main 分支压缩包中已列出的论文，未从同名作者或其他主页自行增加论文。下表是本次交付快照，页面只读取 `_data`。

## 结论与待确认事项

- 原压缩包 SHA-256 为 `73E4A207F6CD35F59CE7994D209670534745C461CEF8805DD3E1700B167FC14B`。与原 pub.md 逐条比对了 25 篇标题、会议或期刊、展示年份、全部姓名及贡献标记。保留原顺序，双连字符按原网页显示为连接号。首篇原本未加粗本人姓名，现由程序自动识别。
- 25 篇中有 22 篇具备直接 Paper 入口，3 篇暂时只有可靠的会议议程、报告入口或待启用 DOI。25 篇均可生成 BibTeX，已有 19 个 DOI 和 12 篇原摘要。按本人要求，原摘要保留在数据中，所有视图均隐藏 Abstract。链接或元数据未列出只表示本次未确认，并不表示资源不存在。
- First Author 共 8 篇，按原始第一位作者得到 imbalance、rr、tml、charge、ecai、acv-tree，另按共同贡献标记纳入 grascl 和 slu。rr、ecai 自身也有共同贡献标记，计数去重。通讯 4 篇为 llm4elcm、iacn、ecai、bcth，均由原文标记或原主页作者上标确定。没有按末位署名推断。llm4elcm、grascl 的角色依据本人原页，建议取终稿再次核对。其余无明示贡献的姓名不推断。可复核 [ICASSP 首页面注](https://arxiv.org/pdf/2203.12067)、[IACN 出版页](https://journals.sagepub.com/doi/abs/10.3233/IDA-205632)、[ECAI 合作者页](https://hecongqing.online/)、[BCTH 首页面注](https://aclanthology.org/2020.aacl-main.7.pdf)。
- **博士日期与联系方式**。本人已确认湖南大学博士经历为 2021.09 – 2025.06，与简介中的毕业时间一致。现职为湖南师范大学讲师。按本人提供的地址将 yuquanle@hunnu.edu.cn 列在首位，原站的 leyuquan@hnu.edu.cn 列在第二位。
- **作者姓名**。BIBM B1908 原站写 Ka Huang，会议议程与[合作者主页](https://jiaweiwang-ai.github.io/)写 Kai Huang。正文保留原写法，BibTeX 使用已核实的会议题名和 2026 年，正式页码待补。BCTH 原站和 [ACL 元数据](https://aclanthology.org/2020.aacl-main.7/)为 Ying Wenjie，PDF 首页为 Wenjie Ying，当前跟随 ACL 记录。ECAI 合作者主页漏列 Xiaodong He，原主页与 Crossref 均列出，保留六人。
- **发表年份和缩写**。LLM4ELCM、On Imbalance、GraSCL 的原展示年份分别为 2026、2025、2024。正式卷期年份分别为 2027、2026、2025。新闻用接收月份，页面年份和排序沿用原站，BibTeX 采用卷期年份。同年没有精确日期的条目保持原顺序。原站 2019 和 2024 两条用 TALSP，正式名称为 IEEE/ACM Transactions on Audio, Speech, and Language Processing，通常缩写 TASLP。页面未改简称，请本人确认是否统一。
- **竞赛名次**。2018 达观杯同时写有“季军”“4st/3131”“排名3”，AIIA 杯为“5st/451”“排名4”。可能涉及队伍名次和个人排序，现保留原信息。请确认名次、分母及英文序数。2018 年以外的条目也保留原个人排名。
- 原站导航存在已注释的 Collaborators 入口，预览移除空跳转。原 2 项荣誉、4 段教育、2 段工作或实习、2 次报告、7 项审稿、13 项竞赛、12 项专利都保留，末两栏可展开。

## 配图核查与缺项

1. **Memory in the Background**。配套 ARM 仓库提供了 KDD 2027 DOI 和 BibTeX，BibTeX 已记录 ARM 仓库提供的 KDD 2027 DOI，但 DOI 当前尚未解析，页面暂不启用 Paper 链接。论文原文图像没有可用的公开下载地址，页面继续保留明确的 Preview placeholder。
2. **Length-Aligned**。当前图像来自 BIBM 2026 官方作者报告的 03:52 画面。官方论文 PDF 请求返回 403，待取得论文原文后替换。
3. **TPVEPR**。当前图像来自 BIBM 2026 官方作者报告的 02:15 画面。官方论文 PDF 请求返回 403，待取得论文原文后替换。
4. **Boundary-aware SAM**。当前图像来自 BIBM 2026 官方作者报告的 03:55 画面。官方论文 PDF 请求返回 403，待取得论文原文后替换。
5. **LLM4ELCM**。作者 GitHub 仓库只有代码、提示词和实验结果文件。页面现使用 Elsevier 官方图像地址的 Figure 2 框架图，展示 MVP-LLM4ELCM 的多视图推理流程，页面使用本地 JPG。完整论文仍需正式授权后再确认图号和复用条件。
6. **IACN**。出版社页面可确认标题、作者和摘要。作者在 ResearchGate 上传了图 1，但图片请求返回 403。按本人确认，页面保留当前 Preview placeholder。
## 作者筛选中的配图

两个作者筛选采用与 Latest 相同的图文版式。All 保持纯文字。共用的论文仅维护一张图。图像仅供本地预览，**发布前逐张确认复用权限**，尤其是会议报告、合作者配图与出版物插图。下列图均来自对应论文，未重绘方法或修改实验数值。

| 论文 | 图像来源 |
| --- | --- |
| imbalance | 作者 [CVG_Imbalance 仓库](https://github.com/yuquanle/CVG_Imbalance)中的 [CTG.png](https://github.com/yuquanle/CVG_Imbalance/blob/main/figs/CTG.png) 评价指标计算流程图 |
| rr | [R² 项目流程图](https://yuquanle.github.io/RR-homepage/static/images/pipeline.png) |
| tml | [TML 项目模型图](https://yuquanle.github.io/tml-homepage/static/images/TML_model.png) |
| grascl | [GraSCL 项目](https://paperpreview.wixsite.com/grascl)中的[框架图](https://static.wixstatic.com/media/77adb0_91f47966ac8245f0a69167f45d9a8d0a~mv2.png)，源码在[主页底部 Google Drive 下载区](https://drive.google.com/drive/folders/1sO2IV2H348uwaqBDO-QpaflKAN2VsT9D?usp=sharing) |
| slu | [预印本第 2 页图 1](https://arxiv.org/pdf/2203.12067#page=2) |
| charge | [合作者公开的 CIKM 论文第 3 页图 2](https://chenmengdx.github.io/papers/CIKM-22.pdf#page=3) |
| ecai | [SAttCaps 模型结构，第 3 页图 2](https://journals.sagepub.com/doi/pdf/10.3233/FAIA200295#page=3)。图像截取自同篇会议稿，仅裁去页面正文和图注，保留完整图形。© 2020 Yuquan Le 等作者及 IOS Press，[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)。原先的图 1 为罪名分布，已替换。 |
| acv-tree | [IJCAI 论文第 3 页图 3](https://www.ijcai.org/proceedings/2018/0575.pdf#page=3) |
| llm4elcm | [Elsevier 官方图像资源 Figure 2](https://ars.els-cdn.com/content/image/1-s2.0-S0020025526011308-gr2.jpg)，本地使用 MVP-LLM4ELCM 框架图 |
| bcth | [ACL Anthology 论文第 3 页图 1](https://aclanthology.org/2020.aacl-main.7.pdf#page=3) |
| iacn | [本人上传的图 1](https://www.researchgate.net/figure/Overview-of-IACN_fig1_359410449) 可核对到，但当前访问返回 403，使用 Preview placeholder |

ECAI [会议预印本](https://ecai2020.eu/papers/98_paper.pdf)的 TLS 证书在本机校验时已过期。所取图像已与出版方的标题、署名、图注和图内文字交叉核对。外链使用 DOI 和出版方来源。出版方全文可通过公开索引核实，本机对其直接请求曾遇到访问限制。

## 逐篇资源索引

“原文”指数据中有核实过的摘要原文。“待补”表示暂无相应资料。无 DOI 的论文保留可验证的版本入口。除本表外，数据文件保留可用的代码和项目链接。

| 记录 ID | 核查入口 | 摘要 | 引用 | 其他待核 |
| --- | --- | --- | --- | --- |
| memory | [ARM 配套项目](https://github.com/JiaweiWang-AI/ARM)、[KDD 2027 DOI](https://doi.org/10.1145/3862868.3871332) | 待补 | 已有 | DOI 当前未解析，论文原文图像 |
| length-aligned | B2149，见上 | 待补 | 议程 | 正式论文、页码、公开代码 |
| tpvepr | B2136，见上 | 待补 | 议程 | 正式论文、页码、公开代码 |
| boundary-sam | [B1908 议程](https://www3.cs.stonybrook.edu/~bibm2026/BIBM2026_Program_Schedule_Videos.html#p-B1908)、[BIBM PDF](https://www3.cs.stonybrook.edu/~bibm2026/documents/MainConference/sec6/papers/B1908.pdf) | 待补 | 议程 | Ka / Kai、页码 |
| llm4elcm | [正式卷期](https://doi.org/10.1016/j.ins.2026.124199) | 待补 | 已有 | 展示年份及标记 |
| deeptaxon | [ACM](https://doi.org/10.1145/3770855.3818997)、[预印本](https://arxiv.org/abs/2604.24029) | 原文 | 已有 | 摘要采用预印本版本 |
| imbalance | [IEEE](https://doi.org/10.1109/tnnls.2025.3622490)、[作者项目](https://yuquanle.github.io/Case-type-oriented-metrics-homepage/) | 原文 | 已有 | 展示年份 |
| ncg | [ICLR 论文集](https://proceedings.iclr.cc/paper_files/paper/2025/hash/f25d75fc760aec0a6174f9f5d9da59b8-Abstract-Conference.html) | 原文 | 已有 | DOI 未确认 |
| termdiffusum | [ACL Anthology](https://aclanthology.org/2025.coling-main.216/) | 原文 | 已有 | ACL 记录未列 DOI |
| grounding | [ESWA](https://doi.org/10.1016/j.eswa.2025.126650) | 待补 | 已有 | — |
| evidence | [计算机科学 52 卷 2 期](https://www.jsjkx.com/EN/volumn/volumn_405.shtml) | 待补 | 已有 | 原维普链接返回 412，改用期刊 DOI |
| rr | [IEEE](https://doi.org/10.1109/taslp.2024.3365389)、[作者项目](https://yuquanle.github.io/RR-homepage/) | 原文 | 已有 | 简称。仓库网页一度超时，已通过[作者 README](https://raw.githubusercontent.com/yuquanle/RR/main/README.md)核实 |
| tml | [ESWA](https://doi.org/10.1016/j.eswa.2023.122103)、[作者项目](https://yuquanle.github.io/tml-homepage/) | 原文 | 已有 | — |
| grascl | [IEEE](https://doi.org/10.1109/tnnls.2023.3344634)、[作者项目](https://paperpreview.wixsite.com/grascl)、[主页底部源码下载](https://drive.google.com/drive/folders/1sO2IV2H348uwaqBDO-QpaflKAN2VsT9D?usp=sharing) | 原文 | 已有 | 展示年份及共同贡献 |
| loader | [IEEE](https://doi.org/10.1109/tsc.2023.3280575)、[作者稿](https://cszjwang.github.io/sub_pages/pps/tsc23.pdf) | 原文 | 已有 | 摘要来自作者稿 |
| dml-stvg | [ACM](https://doi.org/10.1145/3581783.3613822) | 待补 | 已有 | — |
| slu | [IEEE](https://doi.org/10.1109/icassp43922.2022.9747198)、[预印本](https://arxiv.org/abs/2203.12067) | 原文 | 已有 | 摘要采用预印本版本 |
| iacn | [出版方](https://doi.org/10.3233/ida-205632) | 原文 | 已有 | — |
| enms | [Springer](https://doi.org/10.1007/s11390-022-2125-6) | 待补 | 已有 | — |
| charge | [ACM](https://doi.org/10.1145/3511808.3557379)、[作者公开稿](https://chenmengdx.github.io/papers/CIKM-22.pdf) | 待补 | 已有 | — |
| ecai | [IOS Press](https://doi.org/10.3233/faia200295)、[出版方 PDF](https://journals.sagepub.com/doi/pdf/10.3233/FAIA200295) | 待补 | 已有 | 以原站和 Crossref 六人名单为准 |
| bcth | [ACL Anthology](https://aclanthology.org/2020.aacl-main.7/) | 原文 | 已有 | 第一作者姓名显示顺序 |
| secaps | [Springer](https://doi.org/10.1007/978-3-030-30490-4_19) | 待补 | 已有 | — |
| similarity | [IEEE](https://doi.org/10.1109/taslp.2019.2899494) | 待补 | 已有 | 简称 |
| acv-tree | [IJCAI](https://www.ijcai.org/proceedings/2018/575) | 原文 | 已有 | — |

## 证据范围

用原站署名作为展示基线，结合 [DBLP](https://dblp.org/pid/220/7267.html)、出版方、项目页及 [Crossref REST](https://api.crossref.org/works) 的作品查询核对。Crossref 查询参数为 query.bibliographic 取标题、query.author 取 Yuquan Le、rows 取 3，部分改用已知 DOI 查询或用 DeepTaxon 标题独查。核对标题、作者及载体后再采用相关记录。不同版本可能存在卷期年份差异。IEEE、ACM、Elsevier、Springer 和 OpenReview 部分页面在自动请求中返回挑战页、限流或超时，保留有原站或书目来源支持的链接，未保证所有外部网页可在所有网络无障碍访问。

GitHub Pages 通过 main 分支自动发布。检查报告保留在本地，上线时排除 checks 目录。访客统计使用 Cloudflare Workers 与 D1 支持的汇总接口，未引入第三方脚本。已删除旧演示数据。正式站与预览环境的区别见 [维护手册](MAINTENANCE.md)。地球仪使用 Natural Earth 的 [国家和地区](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_countries.geojson) 和 [地图单元](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_map_units.geojson) 标签坐标，按 ISO_A2_EH 取对应的 LABEL_X 和 LABEL_Y 并保留两位小数。每个地区只画一个点。

本次补充了 canonical、Open Graph、Twitter Card、Schema.org Person、favicon 和 robots.txt。正式 sitemap 继续由 `_config.yml` 中的 `jekyll-sitemap` 插件生成。当前开发机未安装 Ruby、Bundler 或 Jekyll，真实 Jekyll 构建需在具备该环境的电脑上运行 `tools/jekyll-build.ps1`。

检索流程参考 Kassis、Agarwal、He、Patel 与 Brueckner 的 [Scientific Agent Skills](https://arxiv.org/abs/2609.00065)。仅在维护材料中记录工具来源，不计入个人论文列表。
