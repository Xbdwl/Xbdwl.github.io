const { execSync } = require('child_process');

const token = execSync('gh auth token', { encoding: 'utf8' }).trim();
const repo = 'Xbdwl/Xbdwl.github.io';

const body = [
  '这是一篇**测试文章**，用来验证「Issue 写博客」链路：标题 → 文章标题，正文 → 文章内容，标签 → 分类和标签。',
  '',
  '## 公式',
  '',
  '时间复杂度 $O(n\\log n)$，以及一个块级公式：',
  '',
  '$$\\sum_{i=1}^{n} a_i = S$$',
  '',
  '## 代码',
  '',
  '```cpp',
  'int main() {',
  '  int n;',
  '  std::cin >> n;',
  '  return 0;',
  '}',
  '```',
  '',
  '> 如果这段文字正常出现在博客上，说明整条链路通了，之后随便写。',
].join('\n');

async function api(method, path, payload) {
  const res = await fetch('https://api.github.com' + path, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'User-Agent': 'blog-setup',
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, data: text ? JSON.parse(text) : null };
}

(async () => {
  const r = await api('POST', `/repos/${repo}/issues`, {
    title: '测试：用 Issue 发文章',
    body,
    labels: ['blog', '笔记'],
  });
  if (!r.ok) {
    console.error('create failed', r.status, JSON.stringify(r.data));
    process.exit(1);
  }
  console.log('issue #' + r.data.number, r.data.html_url);
})();
