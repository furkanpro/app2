@echo off
REM ============================================================
REM Finasist - Tum servisleri durdur (Docker container'lar dahil)
REM ============================================================
setlocal
cd /d "%~dp0.."

echo.
echo ============================================
echo   Finasist - Servisler durduruluyor
echo ============================================
echo.

where docker >nul 2>&1
if not errorlevel 1 (
    echo Docker container'lar durduruluyor...
    docker compose down 2>nul
    docker stop finasist-mongo 2>nul
)

echo.
echo Manuel calisan node/python pencereleri varsa elle Ctrl+C ile durdur.
echo.
pause
endlocal
