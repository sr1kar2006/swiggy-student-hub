@echo off
REM Swiggy Student Hub prototype - one-click start for recording day.
cd /d "%~dp0\.."
if not exist "node_modules" (
  echo Installing dependencies, this takes a minute...
  call npm install --no-audit --no-fund
)
echo.
echo   Starting the prototype on http://localhost:5180
echo   Press D for director mode, M for the MCP console.
echo.
start "" "http://localhost:5180"
call npm run dev
