# Script de Inicialização Simultânea - Florável Ecossistema Integrado (Localhost Demo Day)

Write-Host "========================================================" -ForegroundColor Magenta
Write-Host "   INICIALIZANDO ECOSSISTEMA FLORÁVEL (LOCALHOST)" -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Magenta
Write-Host ""

$env:VITE_API_URL = "http://localhost:8080"

Write-Host "[1/4] Iniciando Landing Page (Porta 5173)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:VITE_API_URL='http://localhost:8080'; npm run dev:landing"

Write-Host "[2/4] Iniciando Espaço da Mãe (Porta 5174)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:VITE_API_URL='http://localhost:8080'; npm run dev:mae"

Write-Host "[3/4] Iniciando Portal do Terapeuta (Porta 5175)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:VITE_API_URL='http://localhost:8080'; npm run dev:psicologo"

Write-Host "[4/4] Iniciando Dashboard RH (Porta 5176)..." -ForegroundColor Blue
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:VITE_API_URL='http://localhost:8080'; npm run dev:rh"

Write-Host ""
Write-Host "========================================================" -ForegroundColor Magenta
Write-Host "   TODAS AS INTERFACES ESTÃO CONECTADAS AO BACKEND LOCAL!" -ForegroundColor Green
Write-Host "   API Back-end:          http://localhost:8080" -ForegroundColor White
Write-Host "   Landing Page:          http://localhost:5173" -ForegroundColor White
Write-Host "   Espaço da Mãe:         http://localhost:5174" -ForegroundColor White
Write-Host "   Portal do Terapeuta:   http://localhost:5175" -ForegroundColor White
Write-Host "   Dashboard RH:          http://localhost:5176" -ForegroundColor White
Write-Host "========================================================" -ForegroundColor Magenta
