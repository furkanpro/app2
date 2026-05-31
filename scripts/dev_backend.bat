@echo off
REM ============================================================
REM Finasist - Backend baslat (venv + uvicorn --reload)
REM Python 3.11+ gerekli.
REM ============================================================
setlocal
cd /d "%~dp0..\backend"

echo.
echo ============================================
echo   Finasist - Backend baslatiliyor
echo ============================================
echo.

if not exist ".env" (
    echo [HATA] backend\.env bulunamadi.
    echo Once scripts\setup.bat scriptini calistir.
    pause
    exit /b 1
)

where python >nul 2>&1
if errorlevel 1 (
    echo [HATA] Python bulunamadi. Python 3.11+ yukle:
    echo https://www.python.org/downloads/
    pause
    exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
    echo Virtualenv olusturuluyor...
    python -m venv .venv
    if errorlevel 1 (
        echo [HATA] Virtualenv olusturulamadi
        pause
        exit /b 1
    )
)

echo Virtualenv aktive ediliyor ve bagimliliklar yukleniyor...
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

if errorlevel 1 (
    echo [HATA] pip install basarisiz
    pause
    exit /b 1
)

echo.
echo ============================================
echo   Backend baslatiliyor: http://localhost:8001
echo   Swagger UI:           http://localhost:8001/docs
echo   Durdurmak icin: Ctrl+C
echo ============================================
echo.

uvicorn server:app --host 0.0.0.0 --port 8001 --reload

endlocal
