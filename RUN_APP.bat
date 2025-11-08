@echo off
echo ========================================
echo   Gesture Connect - Starting Servers
echo ========================================
echo.

echo [1/2] Starting Backend Server (Flask)...
start "Gesture Connect Backend" cmd /k "cd /d %~dp0server && python app.py"
timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend Server (React)...
start "Gesture Connect Frontend" cmd /k "cd /d %~dp0client && npm start"
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo   Servers are starting!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Two new windows will open - keep them open!
echo Wait 30-60 seconds for the frontend to compile.
echo.
echo Press any key to exit this window...
pause >nul

