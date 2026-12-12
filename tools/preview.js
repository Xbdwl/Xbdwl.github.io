#!/usr/bin/env node
/**
 * 本地预览：开一个窗口跑 hexo server，然后打开浏览器。
 * 改文件会自动热更新，Ctrl+C 关掉窗口即停止。
 */

const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const URL = 'http://localhost:4000';

spawn('cmd.exe', ['/c', 'start', 'Hexo 预览', 'cmd.exe', '/k', 'npx hexo server'], {
  cwd: ROOT,
  detached: true,
  stdio: 'ignore',
  windowsHide: false,
}).unref();

setTimeout(() => {
  spawn('cmd.exe', ['/c', 'start', '', URL], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  console.log('预览窗口已打开，浏览器地址：' + URL);
  console.log('（关掉那个黑窗口就停止预览，不影响线上）');
}, 3000);
