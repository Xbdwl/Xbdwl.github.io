#!/usr/bin/env node
/**
 * 新建一篇博客文章：
 *   1. 弹一个中文输入框问标题（也可以直接把标题当参数传进来）
 *   2. 用 pinyin-pro 把标题转成英文/拼音文件名（避免中文网址）
 *   3. 生成 source/_posts/<slug>.md，带好 front-matter 和题解骨架
 *   4. 用 MarkText 打开它
 */

const fs = require('fs');
const path = require('path');
const { execFileSync, spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const POSTS = path.join(ROOT, 'source', '_posts');
const TITLE_FILE = path.join(process.env.TEMP || process.env.TMP || '.', 'blog-title.txt');

function askTitle() {
  const script = [
    'Add-Type -AssemblyName Microsoft.VisualBasic',
    "$t = [Microsoft.VisualBasic.Interaction]::InputBox('请输入文章标题（中文即可）', '新建文章', '')",
    'if ($t) { [IO.File]::WriteAllText($env:TEMP + "\\blog-title.txt", $t, [Text.Encoding]::UTF8) }',
  ].join('; ');
  try {
    execFileSync('powershell.exe', ['-NoProfile', '-STA', '-Command', script], { stdio: 'ignore' });
  } catch {
    /* 忽略：文件不存在时下面会兜底 */
  }
  if (!fs.existsSync(TITLE_FILE)) return '';
  const title = fs.readFileSync(TITLE_FILE, 'utf8').trim();
  fs.unlinkSync(TITLE_FILE);
  return title;
}

function toSlug(title) {
  let text;
  try {
    text = require('pinyin-pro').pinyin(title, {
      toneType: 'none',
      type: 'string',
      nonZh: 'consecutive',
    });
  } catch {
    text = title;
  }
  let slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');
  return slug || 'post';
}

function uniquePath(slug) {
  let file = path.join(POSTS, `${slug}.md`);
  let i = 2;
  while (fs.existsSync(file)) {
    file = path.join(POSTS, `${slug}-${i++}.md`);
  }
  return file;
}

function now() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(
    d.getSeconds()
  )}`;
}

function template(title) {
  return `---
title: ${JSON.stringify(title)}
date: ${now()}
description:
categories:
  - 随笔
tags:
mathjax: true
---

在这里写一句话摘要（会显示在首页卡片上）。

<!-- more -->

## 思路

## 复杂度

## 代码

\`\`\`cpp

\`\`\`

## 坑点

1. 
`;
}

function findMarkText() {
  const candidates = [
    path.join(process.env.LOCALAPPDATA || '', 'Programs', 'marktext', 'MarkText.exe'),
    path.join(process.env.LOCALAPPDATA || '', 'Programs', 'MarkText', 'MarkText.exe'),
    path.join(process.env.ProgramFiles || '', 'MarkText', 'MarkText.exe'),
    path.join(process.env['ProgramFiles(x86)'] || '', 'MarkText', 'MarkText.exe'),
  ];
  return candidates.find((p) => p && fs.existsSync(p));
}

function openEditor(file) {
  const exe = findMarkText();
  // 某些宿主进程会设置 ELECTRON_RUN_AS_NODE，导致 Electron 应用被当成 node 启动而静默退出
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  if (exe) {
    spawn(exe, [file], { detached: true, stdio: 'ignore', env, windowsHide: false }).unref();
    return 'MarkText';
  }
  spawn('cmd.exe', ['/c', 'start', '', file], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  return '系统默认程序';
}

const argTitle = process.argv.slice(2).join(' ').trim();
const title = argTitle || askTitle();

if (!title) {
  console.log('已取消：没有输入标题。');
  process.exit(0);
}

fs.mkdirSync(POSTS, { recursive: true });
const file = uniquePath(toSlug(title));
fs.writeFileSync(file, template(title), 'utf8');

const openedWith = openEditor(file);
console.log('');
console.log('已创建：' + path.relative(ROOT, file));
console.log('标题：' + title);
console.log('已用 ' + openedWith + ' 打开，写完记得双击 publish.cmd 发布。');
