# Xbdwl 的博客

Hexo 8 + Butterfly 5.7 搭建的个人技术博客，部署在 **https://xbdwl.github.io**。

写的是算法竞赛题解（Codeforces / 洛谷）和学习笔记。

## 写作速查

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
