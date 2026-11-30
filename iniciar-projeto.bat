@echo off
echo ========================================================
echo   INICIALIZANDO ECOSSISTEMA FLORAVEL (LOCALHOST)
echo ========================================================
echo.
set VITE_API_URL=http://localhost:8080

echo [1/4] Iniciando Landing Page (Porta 5173)...
start cmd /k "title Floravel Landing && set VITE_API_URL=http://localhost:8080&& npm run dev:landing"

echo [2/4] Iniciando Espaco da Mae (Porta 5174)...
start cmd /k "title Floravel Mae && set VITE_API_URL=http://localhost:8080&& npm run dev:mae"

echo [3/4] Iniciando Portal do Terapeuta (Porta 5175)...
start cmd /k "title Floravel Psicologo && set VITE_API_URL=http://localhost:8080&& npm run dev:psicologo"

echo [4/4] Iniciando Dashboard RH (Porta 5176)...
start cmd /k "title Floravel RH && set VITE_API_URL=http://localhost:8080&& npm run dev:rh"

echo.
echo ========================================================
echo   TODOS OS SERVIDORES CONECTADOS AO BACKEND LOCAL!
echo   API Back-end:          http://localhost:8080
echo   Landing Page:          http://localhost:5173
echo   Espaco da Mae:         http://localhost:5174
echo   Portal do Terapeuta:   http://localhost:5175
echo   Dashboard RH:          http://localhost:5176
echo ========================================================
pause
