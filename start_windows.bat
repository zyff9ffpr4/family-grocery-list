@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo 请先安装 Node.js: https://nodejs.org  /  Please install Node.js first & pause & exit /b)
node server.js
pause
