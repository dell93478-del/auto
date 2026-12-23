@echo off
title Autoverse
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get it from https://nodejs.org and run this again.
  pause
  exit /b 1
)
if not exist "backend\node_modules" (
  echo Setting up the server for the first time...
  call npm --prefix backend install
)
if not exist "frontend\node_modules" (
  echo Setting up the website for the first time...
  call npm --prefix frontend install
)
if not exist "frontend\dist\index.html" (
  echo Preparing the website. This takes about a minute...
  call npm --prefix frontend run build
)

echo Starting Autoverse...
curl -s -o nul -m 3 http://localhost:5000/api/health || start "Autoverse server - keep open" /min cmd /k npm --prefix backend start
curl -s -o nul -m 3 http://localhost:5173/ || start "Autoverse website - keep open" /min cmd /k npm --prefix frontend run preview -- --port 5173 --strictPort

set tries=0
:wait
curl -s -f -o nul -m 3 http://localhost:5173/api/health && goto ready
set /a tries+=1
if %tries% geq 40 goto failed
ping -n 2 127.0.0.1 >nul
goto wait

:ready
if not "%~1"=="/quiet" start "" http://localhost:5173/
echo.
echo Autoverse is open at http://localhost:5173
echo Two small windows are in the taskbar. Keep them open while you use the site.
echo To stop the site, close both of them.
if not "%~1"=="/quiet" ping -n 9 127.0.0.1 >nul
exit /b 0

:failed
echo.
echo The site did not start. Open the two Autoverse windows in the taskbar to see why.
pause
exit /b 1
