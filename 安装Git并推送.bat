@echo off
chcp 65001 >nul
echo =========================================
echo    安装 Git 并推送代码
echo =========================================
echo.

set "GIT_INSTALLER=C:\Users\dwadw\Documents\trae_projects\heran\git-installer.exe"

echo [1/4] 检查 Git 是否已安装...
if exist "C:\Program Files\Git\cmd\git.exe" (
    echo Git 已安装 ✓
) else (
    echo 正在安装 Git...
    start /wait "" "%GIT_INSTALLER%" /VERYSILENT /NORESTART
    echo Git 安装完成 ✓
)

echo.
echo [2/4] 设置环境变量...
set PATH=C:\Program Files\Git\cmd;C:\Program Files\Git\bin;%PATH%

echo.
echo [3/4] 进入项目文件夹...
cd /d "%~dp0"

echo.
echo [4/4] 推送代码到 GitHub...
echo =========================================
echo    注意：会要求输入 GitHub 凭据
echo    用户名：avxiu0615
echo    密码：您的 GitHub 密码或 Personal Access Token
echo =========================================
echo.

git remote add origin https://github.com/avxiu0615/sales-order-system.git
git push -f origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo =========================================
    echo    ✅ 推送成功！
    echo =========================================
    echo 代码已上传到：https://github.com/avxiu0615/sales-order-system
    echo.
    pause
) else (
    echo.
    echo =========================================
    echo    ❌ 推送失败！
    echo =========================================
    echo 请检查网络连接或尝试使用 Personal Access Token
    echo 访问：https://github.com/settings/tokens 创建 token
    echo.
    pause
)