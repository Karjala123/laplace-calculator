#!/bin/bash
set -e

echo "==================================================="
echo "Building Laplace ODE Calculator Full Stack App & APK"
echo "==================================================="

echo "[1/3] Building React 19 Frontend..."
cd "$(dirname "$0")/../frontend"
npm install
npm run build

echo "[2/3] Preparing Android Capacitor Bundle..."
npx cap sync

echo "[3/3] Build complete!"
