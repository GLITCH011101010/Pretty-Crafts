@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is NOT installed. Download it from https://nodejs.org then run this file again. & pause & exit /b)
if not exist .env (copy .env.example .env >nul & echo Created .env file. Open it and set ADMIN_PASSWORD, then run this file again. & pause & exit /b)
if not exist node_modules (call npm install)
echo.
echo Starting server... keep this window open.
echo Open: http://localhost:3000/admin.html
node server.js
echo.
echo Server stopped. Read the error above.
pause
