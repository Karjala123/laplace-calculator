# Laplace Transform Calculator for Solving Ordinary Differential Equations (ODEs)

A complete production-ready full-stack web application and Android APK platform designed for solving first-order and higher-order ordinary differential equations using Laplace transform operational mathematics with step-by-step mathematical proofs.

---

## Features Overview

- **8-Step Derivation Engine**: Formulate ODE $\rightarrow$ Apply Laplace $\mathcal{L}\{\cdot\}$ $\rightarrow$ Transform Derivatives with Initial Conditions $\rightarrow$ Group Terms $\rightarrow$ Solve $Y(s)$ Algebraically $\rightarrow$ Partial Fractions $\rightarrow$ Inverse Laplace $\mathcal{L}^{-1}\{\cdot\}$ $\rightarrow$ Final Solution $y(t)$.
- **Interactive Graphing Module**: Plot response trajectories $y(t)$ vs $t$ using Recharts, zoom/pan controls, multi-curve comparison with unforced homogeneous response, and SVG/PNG image downloads.
- **Formula Library**: Searchable and filterable Laplace transform pairs, property rules, and bookmarking.
- **Practice & Quiz Modules**: Graded practice problems across 4 difficulty tiers with hints, timed MCQ quizzes, certificates, and leaderboards.
- **Multi-Format Solution Exporter**: Export derivations to PDF (jsPDF), Word (.doc format), CSV data, and PNG graph images.
- **Glassmorphic UI**: Built with React 19, Tailwind CSS, Framer Motion animations, KaTeX mathematical typesetting, and dark/light modes.
- **Android APK Build Ready**: Built with Capacitor wrapper for compiling into a native Android APK.
- **Spring Boot 3 REST Backend**: Secured with Spring Security, JWT authentication, Hibernate/JPA, and symbolic ODE solver engine.

---

## Quick Start (Local Development)

### 1. Run Frontend (React 19 + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 2. Run Backend (Spring Boot 3)
```bash
cd backend
java -jar target/laplace-ode-backend-1.0.0.jar
```
Or run with Maven in your IDE (`LaplaceOdeApplication.java`).

### 3. Docker Compose (Full Stack + MySQL)
```bash
docker-compose up --build
```
Access the application at `http://localhost`.

---

## Default Credentials
- **Admin**: Username: `admin` | Password: `admin123`
- **Demo User**: Username: `demo` | Password: `demo123`
