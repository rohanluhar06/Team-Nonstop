@echo off
echo ================================================
echo        CoreInventory - Starting Servers
echo ================================================
echo.

echo [1/2] Starting Backend Server on port 5000...
start "CoreInventory Backend" cmd /k "cd /d %~dp0backend && node server.js"
timeout /t 2 /nobreak >nul

echo [2/2] Starting Frontend on http://localhost:5173...
start "CoreInventory Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo ================================================
echo  Both servers are starting!
echo  Open your browser and go to:
echo  http://localhost:5173
echo ================================================
pause
