@echo off
REM ============================================================
REM Finasist - Hepsini birden baslat (Windows)
REM MongoDB + Backend + Frontend, her biri ayri pencerede.
REM ============================================================
setlocal
cd /d "%~dp0"

echo.
echo ============================================
echo   Finasist - Hepsi birden baslatiliyor
echo ============================================
echo.

if not exist "..\backend\.env" (
    echo [UYARI] backend\.env yok. Once setup.bat calistirilacak.
    call "%~dp0setup.bat"
)

if not exist "..\frontend\.env" (
    echo [UYARI] frontend\.env yok. Once setup.bat calistirilacak.
    call "%~dp0setup.bat"
)

echo [1/3] MongoDB baslatiliyor (yeni pencere)...
start "Finasist - MongoDB" cmd /k "%~dp0dev_mongo.bat"
timeout /t 4 /nobreak >nul

echo [2/3] Backend baslatiliyor (yeni pencere)...
start "Finasist - Backend" cmd /k "%~dp0dev_backend.bat"
timeout /t 5 /nobreak >nul

echo [3/3] Frontend baslatiliyor (yeni pencere)...
start "Finasist - Frontend" cmd /k "%~dp0dev_frontend.bat"

echo.
echo ============================================
echo   Tum servisler ayri pencerelerde calisiyor!
echo ============================================
echo.
echo   Frontend:   http://localhost:3000
echo   Backend:    http://localhost:8001
echo   Swagger:    http://localhost:8001/docs
echo   MongoDB:    localhost:27017
echo.
echo   Servisleri durdurmak icin her pencerede Ctrl+C
echo   MongoDB durdurmak: docker stop finasist-mongo
echo.
timeout /t 8 /nobreak >nul
endlocal
