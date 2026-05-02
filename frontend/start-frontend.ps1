# ============================================================
# start-frontend.ps1
# Installs npm dependencies and starts the React frontend.
# Usage: .\start-frontend.ps1
# ============================================================

Set-Location $PSScriptRoot

Write-Host "Installing npm dependencies..." -ForegroundColor Cyan
npm install

Write-Host ""
Write-Host "Starting React frontend on http://localhost:3000 ..." -ForegroundColor Yellow
Write-Host ""

npm start
