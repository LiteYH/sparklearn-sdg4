#!/bin/bash
# Development Setup Script for Linux/Mac
# Run this script to set up both backend and frontend

echo "=== Learn4All SDG4 - Development Setup ==="
echo ""

# Backend Setup
echo "Setting up Backend..."
cd backend

# Create virtual environment
if [ ! -d ".venv" ]; then
    echo "Creating Python virtual environment..."
    python3.11 -m venv .venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source .venv/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install -r requirements.txt

# Create .env if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
fi

echo "Backend setup complete!"
echo ""

# Return to root
cd ..

# Frontend Setup
echo "Setting up Frontend..."
cd frontend

# Install dependencies
echo "Installing Node dependencies..."
if command -v bun &> /dev/null; then
    echo "Using Bun..."
    bun install
else
    echo "Using npm..."
    npm install
fi

# Create .env if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
fi

echo "Frontend setup complete!"
echo ""

# Return to root
cd ..

echo "=== Setup Complete! ==="
echo ""
echo "To start development:"
echo "1. Backend:  cd backend && source .venv/bin/activate && uvicorn app.main:app --reload"
echo "2. Frontend: cd frontend && npm run dev (or bun dev)"
echo ""
echo "Backend will run on: http://localhost:8000"
echo "Frontend will run on: http://localhost:5173"
