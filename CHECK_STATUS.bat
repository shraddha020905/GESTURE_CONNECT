@echo off
echo ========================================
echo   GESTURE CONNECT - STATUS CHECKER
echo ========================================
echo.

echo Checking Backend (Port 5000)...
netstat -ano | findstr ":5000" | findstr "LISTENING" >nul
if %errorlevel% == 0 (
    echo [OK] Backend is RUNNING
) else (
    echo [X] Backend is NOT running
    echo     Start it with: start_backend.bat
)

echo.
echo Checking Frontend (Port 3000)...
netstat -ano | findstr ":3000" | findstr "LISTENING" >nul
if %errorlevel% == 0 (
    echo [OK] Frontend is RUNNING
    echo.
    echo ========================================
    echo   READY! Open: http://localhost:3000
    echo ========================================
) else (
    echo [X] Frontend is NOT running yet
    echo     Check the frontend terminal window
    echo     Wait for "Compiled successfully!" message
    echo     Then refresh: http://localhost:3000
)

echo.
pause

