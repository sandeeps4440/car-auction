#!/bin/bash
# Car Auction Application - Quick Setup Script for Mac/Linux
# This script automatically installs all dependencies and prepares the application

echo ""
echo "========================================"
echo "   Car Auction Web Application Setup"
echo "========================================"
echo ""

# Check if Node.js is installed
echo "Checking for Node.js..."
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "Node.js is installed!"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "ERROR: npm is not installed!"
    exit 1
fi

echo "npm is installed!"
echo ""

# Install root dependencies
echo "Installing root dependencies..."
if ! npm install; then
    echo "ERROR: Failed to install root dependencies"
    exit 1
fi

echo "✓ Root dependencies installed"
echo ""

# Install backend dependencies
echo "Installing backend dependencies..."
cd backend || exit 1
if ! npm install; then
    echo "ERROR: Failed to install backend dependencies"
    cd ..
    exit 1
fi

echo "✓ Backend dependencies installed"
cd ..
echo ""

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd frontend || exit 1
if ! npm install; then
    echo "ERROR: Failed to install frontend dependencies"
    cd ..
    exit 1
fi

echo "✓ Frontend dependencies installed"
cd ..
echo ""

echo "========================================"
echo "   ✓ Setup Complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo ""
echo "1. Start Backend (Terminal 1):"
echo "   npm run start:backend"
echo ""
echo "2. Start Frontend (Terminal 2):"
echo "   npm run start:frontend"
echo ""
echo "3. Open browser to:"
echo "   http://localhost:3000"
echo ""
echo "4. Create admin account:"
echo "   ./make-admin.sh your_username"
echo ""
echo "For more information, see:"
echo "   - QUICKSTART.md for quick setup"
echo "   - GETTING-STARTED.md for detailed guide"
echo "   - README.md for complete documentation"
echo ""
