-- Run this in phpMyAdmin (or mysql CLI) to set up the database.

CREATE DATABASE IF NOT EXISTS employee_management;
USE employee_management;

-- Admin / HR users who are allowed to log in and manage employee records
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'hr') NOT NULL DEFAULT 'hr',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Departments (kept separate so employees.department_id is a real foreign key)
CREATE TABLE IF NOT EXISTS departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- Employee records (the sensitive data this whole app protects)
CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20),
    department_id INT,
    position VARCHAR(100),
    salary DECIMAL(10, 2) NOT NULL,
    date_of_joining DATE NOT NULL,
    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- Sample departments so the dropdown isn't empty
INSERT INTO departments (name) VALUES
('Engineering'), ('Human Resources'), ('Sales'), ('Marketing'), ('Finance')
ON DUPLICATE KEY UPDATE name = name;
