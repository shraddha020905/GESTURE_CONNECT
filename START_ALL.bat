@echo off
echo ========================================
echo   STARTING GESTURE CONNECT
echo ========================================
echo.

echo [1/2] Starting Backend Server...
start "Backend Server" cmd /k "cd /d %~dp0server && python app.py"

timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d %~dp0client && set SKIP_PREFLIGHT_CHECK=true && set CI=false && npm start"

echo.
echo ========================================
echo   SERVERS STARTING...
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Wait 60 seconds for frontend to compile
echo Then open: http://localhost:3000
echo.
echo Press any key to exit...
pause >nul

