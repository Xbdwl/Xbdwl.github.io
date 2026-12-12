#!/usr/bin/env node
/**
 * 把本地改动提交并推送到 GitHub，触发 Actions 自动构建发布。
 * 没有改动时直接提示，不产生空提交。
 */

const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://xbdwl.github.io';
const ACTIONS = 'https://github.com/Xbdwl/Xbdwl.github.io/actions';

function run(cmd) {
  return execSync(cmd, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function now() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

let status = '';
try {
  status = run('git status --porcelain');
} catch (e) {
  console.error('这里好像不是 git 仓库：' + ROOT);
  process.exit(1);
}

if (!status) {
  console.log('没有要发布的内容：文章都已经提交过了。');
  process.exit(0);
}

const changed = status.split('\n').filter(Boolean);
const added = changed.filter((l) => l.startsWith('A ') || l.startsWith('??')).length;

console.log(`发现 ${changed.length} 个文件改动${added ? `（新增 ${added} 个）` : ''}，开始提交…`);
run('git add -A');
run(`git commit -m "post: ${now()} 更新"`);

let pushed = false;
for (let attempt = 1; attempt <= 2 && !pushed; attempt++) {
  try {
    run('git push origin main');
    pushed = true;
  } catch (e) {
    if (attempt === 2) {
      console.error('推送失败，可能是网络问题。稍后再双击一次 publish.cmd 即可。');
      console.error(String(e.stderr || e.message).split('\n').slice(0, 3).join('\n'));
      process.exit(1);
    }
    console.log('推送超时，重试一次…');
  }
}

console.log('');
console.log('已推送到 GitHub，1 分钟左右自动上线：');
console.log('  网站：  ' + SITE);
console.log('  构建：  ' + ACTIONS);
