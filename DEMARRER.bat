@echo off
chcp 65001 >nul
setlocal
title Mon Mini-Web - Demarrage

cd /d "%~dp0"

echo.
echo ==========================================
echo          MON MINI-WEB - DEMARRAGE
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js n'est pas installe sur cet ordinateur.
  echo Installe la version LTS depuis https://nodejs.org/
  echo Puis relance DEMARRER.bat.
  start "" "https://nodejs.org/"
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm est introuvable. Reinstalle Node.js LTS puis reessaie.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Premiere utilisation : installation des dependances...
  call npm install
  if errorlevel 1 (
    echo.
    echo Echec de l'installation. Verifie ta connexion internet puis reessaie.
    pause
    exit /b 1
  )
)

echo.
echo Lancement de Mon Mini-Web...
echo Le navigateur va s'ouvrir automatiquement.
echo Pour arreter le serveur, reviens ici et appuie sur Ctrl+C.
echo.

call npm run start
pause
