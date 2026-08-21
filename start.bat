@echo off
title Ikigai & Personality Discovery Game
echo ===================================================
echo  Starting Ikigai Game (Backend & Frontend Launcher)
echo ===================================================
cd /d "%~dp0"
echo [1/2] Checking environment configuration...
if not exist .env (
    echo [!] Warning: .env file not found.
)
echo [2/2] Launching server on http://localhost:3000 ...
start "" http://localhost:3000
npm run start:all
pause

