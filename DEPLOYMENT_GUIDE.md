# Production Deployment & Android APK Build Guide

## 1. Local Production Test
Run npm build in the frontend directory:
```bash
cd frontend
npm install
npm run build
```
Verify that `dist/` bundle is produced cleanly.

## 2. Docker & Nginx Deployment
Ensure Docker and Docker Compose are installed on your host server.

```bash
docker-compose up --build -d
```
Services spun up:
- `laplace-mysql`: MySQL 8.0 container on port 3306
- `laplace-backend`: Spring Boot 3 Java 21 app container on port 8080
- `laplace-frontend`: Nginx reverse proxy serving static React app bundle on port 80

## 3. Building Native Android APK (Capacitor)
To build an installable native Android APK:
```bash
cd frontend
npm run build
npx cap add android
npx cap open android
```
In Android Studio:
1. Select **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
2. The generated APK will be output at `android/app/build/outputs/apk/debug/app-debug.apk`.
