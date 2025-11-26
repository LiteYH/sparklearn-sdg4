# Development Setup Script for Windows
# Run this script to set up both backend and frontend

Write-Host "=== SparkLearn SDG4 - Development Setup ===" -ForegroundColor Green
Write-Host ""

# Backend Setup
Write-Host "Setting up Backend..." -ForegroundColor Cyan
Set-Location backend

# Create virtual environment
if (!(Test-Path .venv)) {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Yellow
    python -m venv .venv
}

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
.\.venv\Scripts\Activate.ps1

# Install dependencies
Write-Host "Installing Python dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt

# Create .env if it doesn't exist
if (!(Test-Path .env)) {
    Write-Host "Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item .env.example .env
}

Write-Host "Backend setup complete!" -ForegroundColor Green
Write-Host ""

# Return to root
Set-Location ..

# Frontend Setup
Write-Host "Setting up Frontend..." -ForegroundColor Cyan
Set-Location frontend

# Install dependencies
Write-Host "Installing Node dependencies..." -ForegroundColor Yellow
if (Get-Command bun -ErrorAction SilentlyContinue) {
    Write-Host "Using Bun..." -ForegroundColor Yellow
    bun install
} else {
    Write-Host "Using npm..." -ForegroundColor Yellow
    npm install
}

# Create .env if it doesn't exist
if (!(Test-Path .env)) {
    Write-Host "Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item .env.example .env
}

Write-Host "Frontend setup complete!" -ForegroundColor Green
Write-Host ""

# Return to root
Set-Location ..

Write-Host "=== Setup Complete! ===" -ForegroundColor Green
Write-Host ""
Write-Host "To start development:" -ForegroundColor Cyan
Write-Host "1. Backend:  cd backend; .\.venv\Scripts\Activate.ps1; uvicorn app.main:app --reload" -ForegroundColor White
Write-Host "2. Frontend: cd frontend; npm run dev (or bun dev)" -ForegroundColor White
Write-Host ""
Write-Host "Backend will run on: http://localhost:8000" -ForegroundColor Yellow
Write-Host "Frontend will run on: http://localhost:5173" -ForegroundColor Yellow
