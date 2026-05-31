@echo off
REM ============================================================
REM Finasist - MongoDB baslat (Docker uzerinden)
REM Docker Desktop'in yuklu ve calisir oldugundan emin ol.
REM ============================================================
setlocal

echo.
echo ============================================
echo   Finasist - MongoDB baslatiliyor
echo ============================================
echo.

where docker >nul 2>&1
if errorlevel 1 (
    echo [HATA] Docker bulunamadi.
    echo Docker Desktop'i yukle: https://www.docker.com/products/docker-desktop
    echo.
    echo Alternatif: MongoDB'yi Community Server olarak yukle:
    echo https://www.mongodb.com/try/download/community
    pause
    exit /b 1
)

docker rm -f finasist-mongo >nul 2>&1

echo MongoDB container baslatiliyor...
docker run -d ^
    --name finasist-mongo ^
    -p 27017:27017 ^
    -v finasist_mongo_data:/data/db ^
    mongo:7

if errorlevel 1 (
    echo [HATA] MongoDB baslatilamadi
    pause
    exit /b 1
)

echo.
echo ============================================
echo   MongoDB calisiyor: mongodb://localhost:27017
echo ============================================
echo.
echo Durdurmak icin:  docker stop finasist-mongo
echo Silmek icin:     docker rm -f finasist-mongo
echo.
pause
endlocal
