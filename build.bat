@echo off
echo Building VSIT Attendance System...
cd /d "%~dp0"
call npm run build
echo.
echo Build complete! Files are in the "dist" folder.
pause
