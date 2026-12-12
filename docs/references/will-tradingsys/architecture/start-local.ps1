<#
.SYNOPSIS
    QuantGen Local Multi-Process Development Launcher (PowerShell)
    Process A: STOCK_TRADING_BackEnd (FastAPI) on http://127.0.0.1:8000
    Process B: MT5 Bridge Server (Python WebSocket) on ws://127.0.0.1:8080
    Process C: QuantGen Express + Vite (Node.js) on http://localhost:3000
#>

[CmdletBinding()]
param(
    [switch]$SkipFastAPI,
    [switch]$SkipMT5Bridge
)

$ErrorActionPreference = "Stop"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  QuantGen Local Multi-Process Development Environment    " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Process A (FastAPI):     http://127.0.0.1:8000/api/fastapi-health" -ForegroundColor Yellow
Write-Host "  Process B (MT5 Bridge):  ws://127.0.0.1:8080" -ForegroundColor Yellow
Write-Host "  Process C (Express):     http://localhost:3000/api/health" -ForegroundColor Yellow
Write-Host "  Proxy Flow:              localhost:3000/api/* -> 127.0.0.1:8000" -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Cyan

$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $rootDir

# 1. Check root .env
if (-not (Test-Path "$rootDir\.env")) {
    if (Test-Path "$rootDir\.env.example") {
        Write-Host "[Setup] Initializing root .env from .env.example..." -ForegroundColor Green
        Copy-Item "$rootDir\.env.example" "$rootDir\.env"
    } else {
        Write-Host "[Setup] Generating default .env with FASTAPI_URL=http://127.0.0.1:8000..." -ForegroundColor Green
        @"
PORT=3000
FASTAPI_URL=http://127.0.0.1:8000
"@ | Out-File -Encoding utf8 "$rootDir\.env"
    }
}

# 2. Start Process A: STOCK_TRADING_BackEnd FastAPI
if (-not $SkipFastAPI) {
    $backendDir = Join-Path $rootDir "STOCK_TRADING_BackEnd"
    if (Test-Path $backendDir) {
        Write-Host "[Process A] Launching STOCK_TRADING_BackEnd FastAPI server in new window..." -ForegroundColor Cyan
        $backendScript = Join-Path $backendDir "start-local.ps1"
        if (Test-Path $backendScript) {
            Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "`"$backendScript`""
        } else {
            Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd `"$backendDir`"; python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload"
        }
        Write-Host "[Process A] FastAPI launch command dispatched." -ForegroundColor Green
    } else {
        Write-Host "[Warning] STOCK_TRADING_BackEnd directory not found. Express will operate with high-fidelity mock fallback." -ForegroundColor Yellow
    }
} else {
    Write-Host "[Info] -SkipFastAPI specified. Operating in mock fallback mode for FastAPI." -ForegroundColor Yellow
}

# 3. Start Process B: MT5 Bridge Server (Python WebSocket)
if (-not $SkipMT5Bridge) {
    $mt5ServerScript = Join-Path $rootDir "mt5_bridge_server.py"
    if (Test-Path $mt5ServerScript) {
        Write-Host "[Process B] Launching MT5 Bridge Server (ws://127.0.0.1:8080) in new window..." -ForegroundColor Cyan
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd `"$rootDir`"; python mt5_bridge_server.py"
        Write-Host "[Process B] MT5 Bridge Server launch command dispatched." -ForegroundColor Green
    }
} else {
    Write-Host "[Info] -SkipMT5Bridge specified. MT5 Bridge Server skipped." -ForegroundColor Yellow
}

# 4. Start Process C: Node.js Express + Vite
Write-Host "[Process C] Starting QuantGen Express (npm run dev)..." -ForegroundColor Cyan
npm run dev
