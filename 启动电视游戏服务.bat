@echo off
chcp 65001 >nul
cd /d "%~dp0"

if not exist "dist\index.html" (
  echo [提示] 首次启动，正在构建游戏网页资源...
  call npm.cmd run build
  if errorlevel 1 (
    echo [错误] 构建失败，请检查 Node.js 环境。
    pause
    exit /b 1
  )
)

start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:8088"
node server.mjs
pause
