@echo off
echo ========================================
echo   VSIT Attendance System - GitHub Deploy
echo ========================================
echo.

cd /d "%~dp0"

echo [1/4] Building production files...
call npm run build
if errorlevel 1 (
  echo ERROR: Build failed!
  pause
  exit /b 1
)
echo Build successful!
echo.

echo [2/4] Initializing git (if not already done)...
git init
git add .
git commit -m "VSIT Attendance System - Initial deploy"
echo.

echo [3/4] Done! Now do the following manually:
echo.
echo   Run these commands in this folder:
echo   git remote add origin https://github.com/YOUR_USERNAME/vsit-attendance-system.git
echo   git branch -M main
echo   git push -u origin main
echo.
echo [4/4] Then enable GitHub Pages:
echo   - Go to your repo on GitHub
echo   - Settings - Pages
echo   - Source: GitHub Actions
echo   - Or use "Deploy from branch" - select gh-pages
echo.
pause
