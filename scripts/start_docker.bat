@echo off
REM ============================================================
REM Finasist - Docker Compose ile hepsini baslat (en kolay)
REM Docker Desktop yuklu ve calisir olmali.
REM ============================================================
setlocal
cd /d "%~dp0.."

echo.
echo ============================================
echo   Finasist - Docker Compose baslatiliyor
echo ============================================
echo.

where docker >nul 2>&1
if errorlevel 1 (
    echo [HATA] Docker bulunamadi.
    echo Docker Desktop yukle: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

if not exist "backend\.env" (
    echo backend\.env yok, setup calistiriliyor...
    call "%~dp0setup.bat"
)

if not exist "frontend\.env" (
    echo frontend\.env yok, setup calistiriliyor...
    call "%~dp0setup.bat"
)

echo.
echo Imajlar derlenip baslatiliyor (ilk seferde 5-10 dakika)...
echo Durdurmak icin: Ctrl+C
echo.

docker compose up --build

endlocal
