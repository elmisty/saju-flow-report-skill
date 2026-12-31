[CmdletBinding()]
param(
    [switch]$OpenBrowser
)

$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $ProjectRoot

if (-not (Test-Path -LiteralPath '.env') -and (Test-Path -LiteralPath '.env.example')) {
    Copy-Item -LiteralPath '.env.example' -Destination '.env'
    Write-Host 'Created .env from .env.example.'
}

$HostPort = 18080
if (Test-Path -LiteralPath '.env') {
    $portLine = Get-Content -LiteralPath '.env' | Where-Object { $_ -match '^\s*HOST_PORT\s*=' } | Select-Object -Last 1
    if ($portLine -match '=\s*(\d+)') {
        $HostPort = [int]$Matches[1]
    }
}

function Start-WithWsl {
    $wsl = Get-Command 'wsl.exe' -ErrorAction SilentlyContinue
    if (-not $wsl) {
        throw 'Docker CLI was not found and wsl.exe is unavailable.'
    }

    $linuxPath = (& wsl.exe wslpath -a -u ($ProjectRoot -replace '\\','/')).Trim()
    if ([string]::IsNullOrWhiteSpace($linuxPath)) {
        throw 'Could not convert the project path for WSL.'
    }
    $escapedPath = $linuxPath.Replace("'", "''")
    $wslCommand = "cd '$escapedPath' && docker compose up -d --build"
    & wsl.exe bash -lc $wslCommand
    if ($LASTEXITCODE -ne 0) {
        throw "Docker Compose failed in WSL with exit code $LASTEXITCODE."
    }
}

$docker = Get-Command 'docker' -ErrorAction SilentlyContinue
if ($docker) {
    & docker compose up -d --build
    if ($LASTEXITCODE -ne 0) {
        Write-Warning 'Windows Docker Compose failed. Retrying through WSL.'
        Start-WithWsl
    }
} else {
    Start-WithWsl
}

$healthUrl = "http://localhost:$HostPort/api/health"
$healthy = $false
for ($attempt = 1; $attempt -le 30; $attempt++) {
    try {
        $response = Invoke-WebRequest -UseBasicParsing -Uri $healthUrl -TimeoutSec 2
        if ($response.StatusCode -eq 200) {
            $healthy = $true
            break
        }
    } catch {
        Start-Sleep -Seconds 1
    }
}

if (-not $healthy) {
    throw "The server did not become healthy within 30 seconds. Check Docker logs with 'docker compose logs'."
}

$url = "http://localhost:$HostPort/"
Write-Host "Saju Flow Report is running at $url"
if ($OpenBrowser) {
    Start-Process $url
}
