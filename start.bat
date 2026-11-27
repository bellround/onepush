@echo off
rem Double-click to run the game on Windows. Installs Node.js / PostgreSQL with winget if missing.
cd /d "%~dp0"

where node >nul 2>nul && goto check_pg
echo [1/2] Node.js not found. Installing with winget...
where winget >nul 2>nul || goto no_winget
winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
set "PATH=%ProgramFiles%\nodejs;%PATH%"
where node >nul 2>nul || goto manual

:check_pg
sc query state= all | findstr /i "postgresql" >nul && goto run
echo [2/2] PostgreSQL not found. Installing with winget...
echo       In the installer, SET A PASSWORD AND REMEMBER IT. Keep port 5432.
where winget >nul 2>nul || goto no_winget
winget install -e --id PostgreSQL.PostgreSQL.17 --interactive --accept-source-agreements --accept-package-agreements
sc query state= all | findstr /i "postgresql" >nul || goto manual

:run
call npm start
pause
exit /b

:no_winget
echo winget is not available on this PC.
:manual
echo Automatic install failed. Install manually, then run this file again:
echo   Node.js    : https://nodejs.org
echo   PostgreSQL : https://www.postgresql.org/download/windows/
pause
exit /b 1
