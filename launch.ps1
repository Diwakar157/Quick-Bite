# ============================================================
# launch.ps1  --  QuickBite Full-Stack Launcher
# Starts MySQL DB, Spring Boot backend, and React frontend
# Usage: Right-click -> "Run with PowerShell"   OR
#        Set-ExecutionPolicy Bypass -Scope Process; .\launch.ps1
# ============================================================

$ROOT     = $PSScriptRoot
$BACKEND  = "$ROOT\backend"
$FRONTEND = "$ROOT\frontend"

Write-Host ""
Write-Host "  ___        _      _    ____  _ _         " -ForegroundColor Yellow
Write-Host " / _ \ _   _(_) ___| | _| __ )(_) |_ ___  " -ForegroundColor Yellow
Write-Host "| | | | | | | |/ __| |/ /  _ \| | __/ _ \ " -ForegroundColor Yellow
Write-Host "| |_| | |_| | | (__|   <| |_) | | ||  __/ " -ForegroundColor Yellow
Write-Host " \__\_\\__,_|_|\___|_|\_\____/|_|\__\___| " -ForegroundColor Yellow
Write-Host ""
Write-Host "  Full-Stack Food Delivery Platform" -ForegroundColor Cyan
Write-Host "  Backend: http://localhost:8081" -ForegroundColor Gray
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor Gray
Write-Host ""

# -- Step 1: Load Database -----------------------------------------
Write-Host "[1/3] Setting up MySQL database..." -ForegroundColor Cyan

# Find mysql.exe
$mysqlPaths = @(
    "mysql",
    "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe",
    "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe",
    "C:\xampp\mysql\bin\mysql.exe",
    "C:\wamp64\bin\mysql\mysql8.0.31\bin\mysql.exe"
)

$mysqlExe = $null
foreach ($p in $mysqlPaths) {
    if (Get-Command $p -ErrorAction SilentlyContinue) {
        $mysqlExe = $p; break
    }
    if (Test-Path $p) {
        $mysqlExe = $p; break
    }
}

if ($mysqlExe) {
    Write-Host "   Found MySQL at: $mysqlExe" -ForegroundColor Green
    Write-Host "   Loading schema (this may ask for your MySQL password)..." -ForegroundColor Gray

    # Try with password 'dbms' silently first
    $schemaFile = "$ROOT\database\schema.sql"
    & $mysqlExe -u root -pdbms -e "SELECT 1;" 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   Connected with password 'dbms'. Loading schema..." -ForegroundColor Green
        & $mysqlExe -u root -pdbms -e "DROP DATABASE IF EXISTS food_delivery_db;"
        cmd /c "`"$mysqlExe`" -u root -pdbms < `"$schemaFile`""
        Write-Host "   Database ready!" -ForegroundColor Green
    } else {
        Write-Host "   Could not auto-connect. Please run DB manually:" -ForegroundColor Yellow
        Write-Host "   mysql -u root -p < `"$schemaFile`"" -ForegroundColor White
        Write-Host ""
        $cont = Read-Host "   Press Enter to continue launching backend+frontend anyway, or type 'skip'"
    }
} else {
    Write-Host "   MySQL not found in PATH. Please set up the database manually:" -ForegroundColor Yellow
    Write-Host "   Open MySQL and run: SOURCE $ROOT\database\schema.sql" -ForegroundColor White
    Write-Host ""
    Read-Host "   Press Enter to continue launching backend and frontend anyway"
}

Write-Host ""

# -- Step 2: Launch Backend in new window --------------------------
Write-Host "[2/3] Starting Spring Boot backend..." -ForegroundColor Cyan
$backendScript = @"
Set-Location '$BACKEND'
`$ErrorActionPreference = 'Stop'

`$mavenVersion = '3.9.6'
`$localMavenDir = '$BACKEND\.mvn-local'
`$mavenHome     = "`$localMavenDir\apache-maven-`$mavenVersion"
`$mvnCmd        = "`$mavenHome\bin\mvn.cmd"

if (-not (Test-Path `$mvnCmd)) {
    Write-Host 'Downloading Maven `$mavenVersion...' -ForegroundColor Cyan
    New-Item -ItemType Directory -Force -Path `$localMavenDir | Out-Null
    `$url = "https://downloads.apache.org/maven/maven-3/`$mavenVersion/binaries/apache-maven-`$mavenVersion-bin.zip"
    Invoke-WebRequest -Uri `$url -OutFile "`$localMavenDir\maven.zip" -UseBasicParsing
    Expand-Archive -Path "`$localMavenDir\maven.zip" -DestinationPath `$localMavenDir -Force
    Remove-Item "`$localMavenDir\maven.zip" -ErrorAction SilentlyContinue
    Write-Host 'Maven ready!' -ForegroundColor Green
}

Write-Host ''
Write-Host '  Backend starting on http://localhost:8081 ...' -ForegroundColor Yellow
Write-Host ''
& `$mvnCmd spring-boot:run
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendScript
Write-Host "   Backend window opened!" -ForegroundColor Green

# Wait a moment before opening frontend
Start-Sleep -Seconds 3

# -- Step 3: Launch Frontend in new window -------------------------
Write-Host "[3/3] Starting React frontend..." -ForegroundColor Cyan
$frontendScript = @"
Set-Location '$FRONTEND'
Write-Host ''
Write-Host '  Installing npm packages...' -ForegroundColor Cyan
npm install
Write-Host ''
Write-Host '  Frontend starting on http://localhost:3000 ...' -ForegroundColor Yellow
Write-Host ''
npm start
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendScript
Write-Host "   Frontend window opened!" -ForegroundColor Green

Write-Host ""
Write-Host "+==========================================+" -ForegroundColor Green
Write-Host "|  QuickBite is launching!                 |" -ForegroundColor Green
Write-Host "|                                          |" -ForegroundColor Green
Write-Host "|  Backend  -> http://localhost:8081       |" -ForegroundColor Green
Write-Host "|  Frontend -> http://localhost:3000       |" -ForegroundColor Green
Write-Host "|                                          |" -ForegroundColor Green
Write-Host "|  Wait ~30s for both servers to start     |" -ForegroundColor Green
Write-Host "+==========================================+" -ForegroundColor Green
Write-Host ""
