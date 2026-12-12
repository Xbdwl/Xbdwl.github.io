# Xbdwl 的博客

Hexo 8 + Butterfly 5.7 搭建的个人技术博客，部署在 **https://xbdwl.github.io**。

写的是算法竞赛题解（Codeforces / 洛谷）和学习笔记。

## 在电脑上写（MarkText + 双击发布）

已经装好 [MarkText](https://www.marktext.me/)：免费、中文界面、所见即所得——标题、加粗、列表、代码块、表格都能点工具栏，不用记 Markdown 语法。

| 双击 | 作用 |
| --- | --- |
| `new-post.cmd` | 弹框输入中文标题 → 自动生成文章并用 MarkText 打开 |
| `publish.cmd` | 把改动提交并推到 GitHub → 1 分钟后网站更新 |
| `preview.cmd` | 本地预览 <http://localhost:4000>（改文件自动刷新） |

写作流程就三步：**双击 `new-post.cmd` → 写 → 双击 `publish.cmd`**。

> 想更顺手：在资源管理器里右键 `new-post.cmd`、`publish.cmd` → **发送到 → 桌面快捷方式**，以后直接在桌面双击，不用进文件夹。

- 文章文件在 `source/_posts/`，文件名是标题的拼音，不用管；
- 想换分类/标签，改文件开头那几行 `-` 下面的字（`题解` / `笔记` / `随笔`）；
- 图片：需要配图时把图放进 `source/img/`，正文里用 `/img/文件名.png` 引用；或者干脆发 Issue 粘贴图片拿外链；
- 想换成 Typora：改 `tools/new-post.js` 里 `findMarkText()` 的路径即可。

## 在网页上写（不用装任何东西）

### 发一个 Issue 就是发一篇博客（最省事）

1. 打开 <https://github.com/Xbdwl/Xbdwl.github.io/issues/new/choose>
2. 标题写文章标题，正文写 Markdown（公式 `$...$`、代码块照常）
3. 右侧 **Labels** 选 `blog`（必须），再加一个分类标签：`题解` / `笔记` / `随笔`；想要别的标签就直接写标签名（没有就先新建一个）
4. 点 **Submit new issue** → 1 分钟后网站上就有这篇

改文章：直接编辑那个 Issue，保存后自动重新发布。
下线：把 Issue **关掉**（Close），文章消失；重新打开就再上线。

> 手机 GitHub App 也能发：新建 Issue → 发布后点右上角 Labels 补上 `blog` 和分类即可。
> 文案规则见 [.github/scripts/issue-posts.js](.github/scripts/issue-posts.js)：标题→文章标题，正文→文章内容，中文标题会自动转成拼音网址。
> Issue 文章在每次构建时重新生成，**不要**在后台/编辑器里改它们的 `.md` 文件，会被覆盖。

### 图形化后台（可选）

1. 打开 <https://app.pagescms.org> → **Sign in with GitHub**
2. 第一次会要求安装 **Pages CMS** GitHub App：选 **Only select repositories**，只勾 `Xbdwl.github.io`，安装
3. 进入项目后，左侧 **文章 → New entry**：填标题、网址名（英文）、日期、摘要，选分类、加标签，正文在 Markdown 编辑器里写
4. 点 **Save** → 自动提交到 `main` → 1 分钟后网站上就有了

正文编辑器支持插入图片（自动传到 `source/img/`）、代码块、公式。**关于页**也能直接在后台改。
表单的定义在 [.pages.yml](.pages.yml)，想加字段（比如封面图）改那个文件即可。
随时可以在 GitHub 的 **Settings → Applications** 里撤销 Pages CMS 的授权。

### 不装后台，直接改文件

1. **网页编辑器**：直接打开
   <https://github.com/Xbdwl/Xbdwl.github.io/new/main/source/_posts>
   文件名填 `cf-2310-div2-E.md`（英文/拼音，别用中文），内容照下面「文章格式」填，最上面那几行 `---` 里的信息别漏。
   点 **Commit changes** 提交到 `main`，1 分钟左右自动上线。
2. **改已有文章**：仓库里进 `source/_posts/`，点文章 → 右上铅笔图标。
3. **github.dev（网页版 VS Code）**：在仓库首页按一下 `.` 键，浏览器里打开完整编辑器，能同屏预览、批量改文件，改完 Commit 即可。手机也能用。

网页写作注意：
- 文件名只决定网址，标题写在 `title:` 里就行；
- 不要提交 `public/`、不要动 `node_modules`（仓库里本来就没有，构建在服务器上跑）；
- 提交后到仓库的 **Actions** 页能看到绿色的部署记录，失败会有红叉。

## 写作速查（本地）

```powershell
cd D:\Files\blog

# 新建文章（文件名建议用英文/拼音，标题在 front-matter 里写中文）
npx hexo new "cf-2310-div2 E"

# 本地预览 http://localhost:4000
npx hexo server

# 发布：push 后 GitHub Actions 自动构建并上线，约 1–2 分钟
git add -A
git commit -m "post: cf-2310-div2 E"
git push
```

- 写完文章先 `hexo server` 看一眼，公式和代码块对不对；
- `hexo clean` 清缓存（改了配置后建议执行）；
- 不需要本地 `hexo generate`，也不要提交 `public/`。

## 文章格式

```yaml
---
title: 洛谷 P2249 查找 · 二分入门
date: 2026-12-10 20:15:00
description: 一句话摘要，会显示在首页卡片上
categories:
  - 题解          # 题解 / 笔记 / 随笔
tags:
  - 二分
  - 洛谷
mathjax: true     # 有公式就加这行（全站已开启）
---
```

正文里用 `<!-- more -->` 标记首页摘要的截断位置。

### 写法小提示（渲染器已换成 markdown-it + KaTeX）

- 公式直接写 `$n*n$` / `$$\sum a_i$$`，星号和下划线不会再被打乱，也不用加 `mathjax: true`；
- 列表要在点后**加一个空格**：`1. ` / `- `，否则会被当成普通文字；
- 标题要**单独一行**：`## 思路`，前面不要粘着正文；
- 表格、删除线、任务列表、脚注都支持；
- 代码块标语言（` ```cpp `）才有高亮。

## 常用改动

| 想改什么 | 改哪里 |
| --- | --- |
| 站名、副标题、作者、网址 | `_config.yml` |
| 导航菜单、头像、背景、代码配色、搜索 | `_config.butterfly.yml` |
| 头像图片 | `source/img/avatar.png` |
| 网站图标 | `source/img/favicon.ico` |
| 关于页内容 | `source/about/index.md` |
| 自定义样式 | 加 `source/css/custom.css`，再在 `_config.butterfly.yml` 的 `inject.head` 里引用 |
| 部署流程 | `.github/workflows/deploy.yml` |

主题配置项文档：<https://butterfly.js.org/posts/4aa8abbe/>

## 目录结构

```
_config.yml              # Hexo 站点配置
_config.butterfly.yml    # 主题配置
source/_posts/           # 文章
source/about/            # 关于页
source/tags|categories/  # 标签页 / 分类页
.github/workflows/       # 自动部署
```

> 主题通过 npm 安装（`node_modules/hexo-theme-butterfly`），升级：`npm i hexo-theme-butterfly@latest`，升级后对照主题包里的 `_config.yml` 看看有没有新增配置项。
