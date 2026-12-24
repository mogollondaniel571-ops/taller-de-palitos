@echo off
chcp 65001 >nul
where node >nul 2>nul || (echo Primero instala Node.js desde https://nodejs.org y vuelve a abrir este archivo. & pause & exit /b)
node "%~dp0instalar.js"
echo.
pause
