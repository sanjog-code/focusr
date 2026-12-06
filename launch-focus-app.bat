@echo off
setlocal enabledelayedexpansion
title Launching Focusr Spatial Studio

cd /d "%~dp0"
set "PORT=3000"
set "APP_URL=http://localhost:%PORT%"

:: Check if port 3000 is already responding
netstat -ano | findstr /R /C:":%PORT% " >nul
if errorlevel 1 (
    echo Starting local Focusr server on port %PORT%...
    if exist "dist\index.html" (
        start "Focusr Server" /B npx --yes serve -s dist -l %PORT% --no-clipboard
    ) else (
        start "Focusr Server" /B npx --yes vite preview --port %PORT%
    )
    timeout /t 2 /nobreak >nul
) else (
    echo Local Focusr server is already running on port %PORT%.
)

echo Launching Focusr Standalone Window...

if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app="%APP_URL%"
    exit /b 0
)

if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files\Microsoft\Edge\Application\msedge.exe" --app="%APP_URL%"
    exit /b 0
)

if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --app="%APP_URL%"
    exit /b 0
)

if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" (
    start "" "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" --app="%APP_URL%"
    exit /b 0
)

start "" "%APP_URL%"
exit /b 0
