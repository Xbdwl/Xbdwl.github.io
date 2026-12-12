@echo off
chcp 65001 >nul
cd /d "%~dp0"
node "%~dp0tools\new-post.js" %*
if errorlevel 1 pause
