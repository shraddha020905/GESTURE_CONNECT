@echo off
echo ========================================
echo   Starting Frontend Server
echo ========================================
cd /d %~dp0client
echo.
echo Current directory: %CD%
echo.
echo Installing any missing dependencies...
call npm install --legacy-peer-deps
echo.
echo Starting React development server...
echo This may take 30-60 seconds...
echo.
echo Watch for "Compiled successfully!" message
echo Then open: http://localhost:3000
echo.
call npm start
pause
