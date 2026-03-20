DROP DATABASE IF EXISTS gradgateway_db;
CREATE DATABASE gradgateway_db;
USE gradgateway_db;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'recruiter') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE student_profiles (
    profile_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    full_name VARCHAR(100),
    roll_number VARCHAR(50),
    branch VARCHAR(100),
    graduation_year YEAR,
    phone VARCHAR(20),
    skills TEXT,
    resume_path VARCHAR(255),
    profile_completed BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE company_profiles (
    company_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    company_name VARCHAR(200),
    recruiter_name VARCHAR(100),
    industry VARCHAR(100),
    company_location VARCHAR(200),
    contact_phone VARCHAR(20),
    website VARCHAR(255),
    company_description TEXT,
    employee_count VARCHAR(50),
    founded_year YEAR,
    hiring_for TEXT,
    benefits TEXT,
    profile_completed BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recruiter_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    company VARCHAR(200) NOT NULL,
    description TEXT,
    package VARCHAR(100),
    location VARCHAR(200),
    posted_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'active',
    FOREIGN KEY (recruiter_id) REFERENCES company_profiles(company_id) ON DELETE CASCADE
);

CREATE TABLE applications (
    application_id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL,
    student_id INT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    graduation_year YEAR NOT NULL,
    resume_path VARCHAR(255),
    status VARCHAR(50) DEFAULT 'New',
    applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES student_profiles(profile_id) ON DELETE CASCADE
);