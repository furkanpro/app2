@echo off
REM ============================================================
REM Finasist - Frontend baslat (yarn install + yarn start)
REM Node.js 18+ ve Yarn gerekli.
REM ============================================================
setlocal
cd /d "%~dp0..\frontend"

echo.
echo ============================================
echo   Finasist - Frontend baslatiliyor
echo ============================================
echo.

if not exist ".env" (
    echo [HATA] frontend\.env bulunamadi.
    echo Once scripts\setup.bat scriptini calistir.
    pause
    exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
    echo [HATA] Node.js bulunamadi. Node 18+ yukle:
    echo https://nodejs.org/
    pause
    exit /b 1
)

where yarn >nul 2>&1
if errorlevel 1 (
    echo Yarn bulunamadi, kuruluyor...
    call npm install -g yarn
    if errorlevel 1 (
        echo [HATA] Yarn kurulamadi
        pause
        exit /b 1
    )
)

echo Frontend bagimliliklar yukleniyor (ilk seferde 1-2 dakika)...
call yarn install

if errorlevel 1 (
    echo [HATA] yarn install basarisiz
    pause
    exit /b 1
)

echo.
echo ============================================
echo   Frontend baslatiliyor: http://localhost:3000
echo   Durdurmak icin: Ctrl+C
echo ============================================
echo.

call yarn start

endlocal
