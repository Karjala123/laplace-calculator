-- Laplace Transform ODE Calculator Database Schema

CREATE DATABASE IF NOT EXISTS laplacedb;
USE laplacedb;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(150),
    college VARCHAR(200),
    course VARCHAR(150),
    avatar_url VARCHAR(500),
    role VARCHAR(50) NOT NULL DEFAULT 'ROLE_USER',
    enabled BOOLEAN DEFAULT TRUE,
    theme_preference VARCHAR(20) DEFAULT 'dark',
    language_preference VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL
);

-- Calculations & History Table
CREATE TABLE IF NOT EXISTS calculations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    equation VARCHAR(500) NOT NULL,
    initial_conditions VARCHAR(250),
    latex_solution TEXT,
    steps_json LONGTEXT,
    order_of_ode INT,
    favorite BOOLEAN DEFAULT FALSE,
    is_bookmarked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Formula Library Table
CREATE TABLE IF NOT EXISTS formula_library (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    time_domain_latex VARCHAR(500) NOT NULL,
    s_domain_latex VARCHAR(500) NOT NULL,
    description TEXT,
    example_latex TEXT,
    is_favorite BOOLEAN DEFAULT FALSE
);

-- Practice Problems Table
CREATE TABLE IF NOT EXISTS practice_problems (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    difficulty VARCHAR(50) NOT NULL,
    equation_latex VARCHAR(500) NOT NULL,
    initial_conditions VARCHAR(250),
    correct_solution_latex VARCHAR(500) NOT NULL,
    hint1 TEXT,
    hint2 TEXT,
    full_explanation TEXT,
    points_reward INT DEFAULT 50
);

-- Quiz Questions Table
CREATE TABLE IF NOT EXISTS quiz_questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    question_text TEXT NOT NULL,
    equation_latex VARCHAR(500),
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_option VARCHAR(10) NOT NULL,
    explanation TEXT,
    category VARCHAR(100)
);

-- Quiz Results Table
CREATE TABLE IF NOT EXISTS quiz_results (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    score INT NOT NULL,
    total_questions INT NOT NULL,
    correct_answers INT NOT NULL,
    time_spent_seconds INT NOT NULL,
    category VARCHAR(100),
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Feedback Table
CREATE TABLE IF NOT EXISTS feedback (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150),
    email VARCHAR(150),
    subject VARCHAR(200),
    message TEXT NOT NULL,
    rating INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
