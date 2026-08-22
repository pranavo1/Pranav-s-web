@echo off
title Push Portfolio to GitHub
echo Pushing latest portfolio files to https://github.com/pranavo1/Pranav-s-web.git ...
cd /d "%~dp0"
"%LOCALAPPDATA%\Programs\Git\cmd\git.exe" push -u origin main --force
echo.
if %errorlevel% equ 0 (
    echo ==============================================
    echo SUCCESS! Portfolio pushed to GitHub repository!
    echo ==============================================
) else (
    echo An error occurred during push.
)
pause