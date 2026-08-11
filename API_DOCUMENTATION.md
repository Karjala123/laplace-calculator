# REST API Documentation - Laplace Transform ODE Calculator

Base URL: `/api`

## Authentication Endpoints

### 1. User Login
- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "username": "demo",
    "password": "demo123"
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "username": "demo",
    "email": "demo@laplaceode.com",
    "role": "ROLE_USER",
    "fullName": "Alex Morgan"
  }
  ```

### 2. User Registration
- **URL**: `/api/auth/register`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "username": "john_doe",
    "email": "john@university.edu",
    "password": "Password123",
    "fullName": "John Doe",
    "college": "MIT",
    "course": "Signals & Systems"
  }
  ```

---

## Calculator & Solver Endpoints

### 1. Solve Ordinary Differential Equation
- **URL**: `/api/calculator/solve`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "equation": "y'' + 4y = 8",
    "y0": 0.0,
    "dy0": 0.0
  }
  ```
- **Response**: `200 OK`
  Contains `originalEquation`, `finalSolutionLatex`, `steps` (array of 8 step details), `plotPoints` (sampled trajectory array for graphing), `initialValueTheoremResult`, and `finalValueTheoremResult`.

---

## Formula Library & Quiz Endpoints

- `GET /api/formulas`: Get standard transform pairs and property rules.
- `GET /api/practice`: Fetch practice problems by difficulty.
- `GET /api/quiz/questions`: Fetch MCQ quiz questions.
- `GET /api/quiz/leaderboard`: Fetch top user scores.
