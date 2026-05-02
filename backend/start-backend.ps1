# ============================================================
# start-backend.ps1
# Auto-downloads Maven locally if not present, then runs the backend.
# Usage: .\start-backend.ps1
# ============================================================

$mavenVersion = "3.9.9"
$localMavenDir = "$PSScriptRoot\.mvn-local"
$mavenHome     = "$localMavenDir\apache-maven-$mavenVersion"
$mavenZip      = "$localMavenDir\apache-maven-$mavenVersion-bin.zip"
$mvnCmd        = "$mavenHome\bin\mvn.cmd"

# ── Download Maven if not already present ──────────────────
if (-not (Test-Path $mvnCmd)) {
    Write-Host "Maven not found locally. Downloading Maven $mavenVersion..." -ForegroundColor Cyan
    New-Item -ItemType Directory -Force -Path $localMavenDir | Out-Null

    # Try multiple mirrors in order
    $urls = @(
        "https://dlcdn.apache.org/maven/maven-3/$mavenVersion/binaries/apache-maven-$mavenVersion-bin.zip",
        "https://archive.apache.org/dist/maven/maven-3/$mavenVersion/binaries/apache-maven-$mavenVersion-bin.zip",
        "https://downloads.apache.org/maven/maven-3/$mavenVersion/binaries/apache-maven-$mavenVersion-bin.zip"
    )

    $downloaded = $false
    foreach ($url in $urls) {
        try {
            Write-Host "Trying: $url" -ForegroundColor Gray
            Invoke-WebRequest -Uri $url -OutFile $mavenZip -UseBasicParsing -TimeoutSec 60
            if (Test-Path $mavenZip) {
                $downloaded = $true
                Write-Host "Downloaded successfully!" -ForegroundColor Green
                break
            }
        } catch {
            Write-Host "Failed: $_" -ForegroundColor Yellow
        }
    }

    if (-not $downloaded) {
        Write-Host ""
        Write-Host "Auto-download failed. Please install Maven manually:" -ForegroundColor Red
        Write-Host ""
        Write-Host "  1. Go to: https://maven.apache.org/download.cgi" -ForegroundColor White
        Write-Host "  2. Download: apache-maven-3.9.9-bin.zip" -ForegroundColor White
        Write-Host "  3. Extract to: C:\maven" -ForegroundColor White
        Write-Host "  4. Add C:\maven\bin to System PATH" -ForegroundColor White
        Write-Host "  5. Restart PowerShell and run: mvn spring-boot:run" -ForegroundColor White
        Write-Host ""
        Read-Host "Press Enter to exit"
        exit 1
    }

    Write-Host "Extracting Maven..." -ForegroundColor Cyan
    Expand-Archive -Path $mavenZip -DestinationPath $localMavenDir -Force
    Remove-Item $mavenZip -ErrorAction SilentlyContinue
    Write-Host "Maven $mavenVersion ready!" -ForegroundColor Green
} else {
    Write-Host "Maven found at: $mavenHome" -ForegroundColor Green
}

# ── Run Spring Boot ────────────────────────────────────────
Write-Host ""
Write-Host "Starting Spring Boot backend on http://localhost:8081 ..." -ForegroundColor Yellow
Write-Host ""

Set-Location $PSScriptRoot
& $mvnCmd spring-boot:run
