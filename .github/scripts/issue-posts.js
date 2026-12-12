#!/usr/bin/env node
/**
 * 把仓库里带 `blog` 标签的 Issue 转成 Hexo 文章。
 *
 * 用法：由 GitHub Actions 在构建前执行（见 .github/workflows/deploy.yml）。
 * 规则：
 *   - 只处理带 `blog` 标签、状态为 open 的 Issue（关闭 = 下线）；
 *   - Issue 标题 → 文章标题，正文 → 文章内容；
 *   - 标签「题解 / 笔记 / 随笔」→ 分类，其余标签 → 文章标签；
 *   - 文件名由标题自动转拼音，冲突自动加后缀。
 *
 * 生成的文件带 `issue: <编号>` 标记，每次构建前会先清掉上一次生成的，
 * 所以改 Issue 会同步更新文章，不需要手动删文件。
 */

const fs = require('fs');
const path = require('path');

const OWNER_REPO = process.env.GITHUB_REPOSITORY;
const TOKEN = process.env.GITHUB_TOKEN;
const POSTS_DIR = path.join(process.cwd(), 'source', '_posts');
const LABEL_REQUIRED = 'blog';
const CATEGORY_LABELS = ['题解', '笔记', '随笔'];
const DEFAULT_CATEGORY = '随笔';

if (!OWNER_REPO || !TOKEN) {
  console.error('缺少 GITHUB_REPOSITORY / GITHUB_TOKEN 环境变量');
  process.exit(1);
}

async function gh(pathname) {
  const res = await fetch(`https://api.github.com${pathname}`, {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'issue-posts-builder',
    },
  });
  if (!res.ok) {
    throw new Error(`GitHub API ${pathname} -> ${res.status} ${await res.text()}`);
  }
  return res;
}

async function listIssues() {
  const all = [];
  for (let page = 1; page <= 5; page++) {
    const res = await gh(
      `/repos/${OWNER_REPO}/issues?state=all&labels=${encodeURIComponent(LABEL_REQUIRED)}&per_page=100&page=${page}`
    );
    const batch = await res.json();
    all.push(...batch.filter((i) => !i.pull_request));
    if (batch.length < 100) break;
  }
  return all;
}

function toSlug(title, number) {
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
    .replace(/^-|-$/g, '');
  if (!slug) slug = `post-${number}`;
  return slug.slice(0, 60).replace(/-+$/, '');
}

function fmtDate(iso) {
  const t = new Date(new Date(iso).getTime() + 8 * 3600 * 1000);
  const p = (n) => String(n).padStart(2, '0');
  return `${t.getUTCFullYear()}-${p(t.getUTCMonth() + 1)}-${p(t.getUTCDate())} ${p(t.getUTCHours())}:${p(
    t.getUTCMinutes()
  )}:${p(t.getUTCSeconds())}`;
}

function makeDescription(body) {
  const text = String(body || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/```[\s\S]*/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/[>*_`~|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.slice(0, 80).trim();
}

function yamlString(value) {
  return JSON.stringify(String(value ?? ''));
}

function buildPost(issue, slug) {
  const labels = issue.labels.map((l) => (typeof l === 'string' ? l : l.name));
  const category = labels.find((l) => CATEGORY_LABELS.includes(l)) || DEFAULT_CATEGORY;
  const tags = labels.filter((l) => l !== LABEL_REQUIRED && !CATEGORY_LABELS.includes(l));
  const description = makeDescription(issue.body);

  const lines = [
    '---',
    `title: ${yamlString(issue.title)}`,
    `date: ${fmtDate(issue.created_at)}`,
    `updated: ${fmtDate(issue.updated_at)}`,
  ];
  if (description) lines.push(`description: ${yamlString(description)}`);
  lines.push('categories:', `  - ${category}`);
  if (tags.length) {
    lines.push('tags:');
    for (const t of tags) lines.push(`  - ${yamlString(t)}`);
  }
  lines.push('mathjax: true');
  lines.push(`issue: ${issue.number}`);
  lines.push('---', '', String(issue.body || '').trim(), '');

  return lines.join('\n');
}

function cleanGeneratedPosts() {
  if (!fs.existsSync(POSTS_DIR)) return;
  for (const file of fs.readdirSync(POSTS_DIR)) {
    if (!file.endsWith('.md')) continue;
    const full = path.join(POSTS_DIR, file);
    const head = fs.readFileSync(full, 'utf8').slice(0, 500);
    if (/^issue:\s*\d+\s*$/m.test(head)) fs.unlinkSync(full);
  }
}

(async () => {
  const issues = await listIssues();
  cleanGeneratedPosts();

  const used = new Set();
  let written = 0;
  for (const issue of issues) {
    if (issue.state !== 'open') continue;
    let slug = toSlug(issue.title, issue.number);
    let unique = slug;
    let i = 2;
    while (used.has(unique)) unique = `${slug}-${i++}`;
    used.add(unique);

    const file = path.join(POSTS_DIR, `${unique}.md`);
    fs.writeFileSync(file, buildPost(issue, unique), 'utf8');
    written++;
    console.log(`+ ${path.relative(process.cwd(), file)}  <- issue #${issue.number}`);
  }
  console.log(`共生成 ${written} 篇 Issue 文章`);
})();
