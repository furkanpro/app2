@echo off
REM ============================================================
REM Finasist - Ilk Kurulum (Windows)
REM .env.local dosyalarini .env olarak kopyalar
REM ============================================================
setlocal
cd /d "%~dp0.."

echo.
echo ============================================
echo   Finasist - Ilk Kurulum
echo ============================================
echo.

if not exist "backend\.env.local" (
    echo [HATA] backend\.env.local bulunamadi.
    echo Lutfen projenin kok klasorunde oldugundan emin ol.
    pause
    exit /b 1
)

if not exist "frontend\.env.local" (
    echo [HATA] frontend\.env.local bulunamadi.
    pause
    exit /b 1
)

echo [1/2] backend\.env olusturuluyor...
copy /Y "backend\.env.local" "backend\.env" >nul
if errorlevel 1 (
    echo [HATA] backend\.env olusturulamadi
    pause
    exit /b 1
)
echo       OK

echo [2/2] frontend\.env olusturuluyor...
copy /Y "frontend\.env.local" "frontend\.env" >nul
if errorlevel 1 (
    echo [HATA] frontend\.env olusturulamadi
    pause
    exit /b 1
)
echo       OK

echo.
echo ============================================
echo   Kurulum tamam!
echo ============================================
echo.
echo SONRAKI ADIM:
echo   backend\.env dosyasini bir editor ile ac
   (Notepad / VSCode / Notepad++)
echo   ve EMERGENT_LLM_KEY satirini kendi anahtarinla degistir:
echo.
echo   EMERGENT_LLM_KEY=sk-emergent-SENIN_ANAHTARIN
echo.
echo   Anahtar almak icin: https://app.emergent.sh -^> Profile -^> Universal Key
echo.
pause
endlocal
