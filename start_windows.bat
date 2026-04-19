@echo off
setlocal
cd /d "%~dp0"

set "APP_TITLE=Foreign Trade MVP"
set "APP_URL=http://localhost:3000"
set "NPM_CMD="

where npm >nul 2>nul && set "NPM_CMD=npm"
if not defined NPM_CMD (
    where pnpm >nul 2>nul && set "NPM_CMD=pnpm"
)

if not defined NPM_CMD (
    echo [ERROR] 未找到 npm 或 pnpm，请先安装 Node.js 18+。
    pause
    exit /b 1
)

if not exist "package.json" (
    echo [ERROR] 当前目录缺少 package.json，请确认脚本放在 foreign-trade-mvp 项目根目录。
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [ERROR] 未检测到 node_modules，请先执行依赖安装：
    echo   npm install
    pause
    exit /b 1
)

echo [%APP_TITLE%] 正在启动 Next.js 开发环境...
echo 打开后请访问：%APP_URL%
echo.

start "%APP_TITLE%" cmd /k "%NPM_CMD% run dev"
exit /b 0
