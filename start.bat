@echo off
chcp 65001 >nul
title donathitho - Ban co tai khoan (cong 8081)
cd /d "%~dp0"
node server.js
pause
