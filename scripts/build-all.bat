@echo off
echo ===================================================
echo Building Laplace ODE Calculator Full Stack App & APK
echo ===================================================

echo [1/3] Building React 19 Frontend...
cd ..\frontend
call npm install
call npm run build

echo [2/3] Preparing Android Capacitor Bundle...
call npx cap sync

echo [3/3] Frontend & Capacitor bundle ready in frontend\dist!
cd ..
echo Build finished successfully!
pause
