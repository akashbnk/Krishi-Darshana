@echo off
echo Starting Krishi-Darshana System...

echo Starting Backend API Server (Port 5000)...
start "Krishi-Darshana Backend" cmd /k "cd /d "%~dp0project" && py -3.13 server.py"

echo Starting Frontend React App (Port 3000)...
start "Krishi-Darshana Frontend" cmd /k "cd /d "%~dp0Krishi darshana\krishi-darshana-react" && npm start"

echo.
echo ==============================================
echo Krishi-Darshana is launching!
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo ==============================================
