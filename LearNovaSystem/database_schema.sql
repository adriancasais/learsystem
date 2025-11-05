-- ============================================================
-- LearNova System - Complete Database Schema
-- ============================================================
-- This schema includes all necessary tables for the LearNova
-- learning management system with proper indexes and constraints
-- ============================================================

-- Drop existing tables if they exist (for clean installation)
DROP TABLE IF EXISTS user_preferences;
DROP TABLE IF EXISTS recent_activity;
DROP TABLE IF EXISTS my_result;
DROP TABLE IF EXISTS student_enrollments;
DROP TABLE IF EXISTS quizzes;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS accounts;

-- ============================================================
-- ACCOUNTS TABLE - User authentication and profiles
-- ============================================================
CREATE TABLE accounts (
                          id INT AUTO_INCREMENT PRIMARY KEY,
                          name VARCHAR(255) NOT NULL,
                          username VARCHAR(100) NOT NULL UNIQUE,
                          password VARCHAR(255) NOT NULL,
                          actor ENUM('student', 'instructor') NOT NULL,
                          section VARCHAR(50) DEFAULT NULL,
                          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                          INDEX idx_username (username),
                          INDEX idx_actor (actor),
                          INDEX idx_section (section)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- USER_PREFERENCES TABLE - User settings and preferences
-- ============================================================
CREATE TABLE user_preferences (
                                  pref_id INT AUTO_INCREMENT PRIMARY KEY,
                                  username VARCHAR(100) NOT NULL UNIQUE,
                                  quiz_reminders BOOLEAN DEFAULT TRUE,
                                  result_notifications BOOLEAN DEFAULT TRUE,
                                  new_course_alerts BOOLEAN DEFAULT FALSE,
                                  profile_visibility BOOLEAN DEFAULT TRUE,
                                  dark_mode BOOLEAN DEFAULT FALSE,
                                  auto_save_progress BOOLEAN DEFAULT TRUE,
                                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                  FOREIGN KEY (username) REFERENCES accounts(username) ON DELETE CASCADE,
                                  INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SUBJECTS TABLE - Courses created by instructors
-- ============================================================
CREATE TABLE subjects (
                          subject_id INT AUTO_INCREMENT PRIMARY KEY,
                          subject_name VARCHAR(255) NOT NULL,
                          description TEXT,
                          instructor VARCHAR(100) NOT NULL,
                          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                          FOREIGN KEY (instructor) REFERENCES accounts(username) ON DELETE CASCADE,
                          INDEX idx_instructor (instructor),
                          INDEX idx_subject_name (subject_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- QUIZZES TABLE - Quiz questions and settings
-- ============================================================
CREATE TABLE quizzes (
                         id INT AUTO_INCREMENT PRIMARY KEY,
                         username VARCHAR(100) NOT NULL,
                         quiz_title VARCHAR(255) NOT NULL,
                         quiz_code VARCHAR(50) NOT NULL,
                         subject VARCHAR(500) NOT NULL,
                         section VARCHAR(50) DEFAULT NULL,
                         question_type VARCHAR(50),
                         timer INT DEFAULT NULL,
                         question TEXT,
                         image LONGBLOB DEFAULT NULL,
                         answer TEXT,
                         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                         FOREIGN KEY (username) REFERENCES accounts(username) ON DELETE CASCADE,
                         INDEX idx_quiz_code (quiz_code),
                         INDEX idx_username (username),
                         INDEX idx_subject (subject),
                         INDEX idx_section (section),
                         INDEX idx_quiz_title (quiz_title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- STUDENT_ENROLLMENTS TABLE - Track student course enrollments
-- ============================================================
CREATE TABLE student_enrollments (
                                     enrollment_id INT AUTO_INCREMENT PRIMARY KEY,
                                     student_username VARCHAR(100) NOT NULL,
                                     subject_id INT NOT NULL,
                                     instructor_username VARCHAR(100) NOT NULL,
                                     enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                     FOREIGN KEY (student_username) REFERENCES accounts(username) ON DELETE CASCADE,
                                     FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE,
                                     FOREIGN KEY (instructor_username) REFERENCES accounts(username) ON DELETE CASCADE,
                                     UNIQUE KEY unique_enrollment (student_username, subject_id),
                                     INDEX idx_student (student_username),
                                     INDEX idx_subject (subject_id),
                                     INDEX idx_instructor (instructor_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- MY_RESULT TABLE - Student quiz results
-- ============================================================
CREATE TABLE my_result (
                           result_id INT AUTO_INCREMENT PRIMARY KEY,
                           username VARCHAR(100) NOT NULL,
                           section VARCHAR(50) DEFAULT NULL,
                           quiz_title VARCHAR(255) NOT NULL,
                           subject VARCHAR(255),
                           score INT NOT NULL,
                           average INT NOT NULL,
                           dateTake DATE NOT NULL,
                           timeTake TIME NOT NULL,
                           created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                           FOREIGN KEY (username) REFERENCES accounts(username) ON DELETE CASCADE,
                           INDEX idx_username (username),
                           INDEX idx_quiz_title (quiz_title),
                           INDEX idx_subject (subject),
                           INDEX idx_section (section),
                           INDEX idx_date (dateTake)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- RECENT_ACTIVITY TABLE - Instructor activity dashboard
-- ============================================================
CREATE TABLE recent_activity (
                                 activity_id INT AUTO_INCREMENT PRIMARY KEY,
                                 instructor VARCHAR(100) NOT NULL,
                                 student VARCHAR(100) NOT NULL,
                                 section VARCHAR(50) DEFAULT NULL,
                                 quiz_title VARCHAR(255) NOT NULL,
                                 subject VARCHAR(255),
                                 score INT NOT NULL,
                                 average INT NOT NULL,
                                 dateTake DATE NOT NULL,
                                 timeTake TIME NOT NULL,
                                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                 FOREIGN KEY (instructor) REFERENCES accounts(username) ON DELETE CASCADE,
                                 FOREIGN KEY (student) REFERENCES accounts(username) ON DELETE CASCADE,
                                 INDEX idx_instructor (instructor),
                                 INDEX idx_student (student),
                                 INDEX idx_subject (subject),
                                 INDEX idx_section (section),
                                 INDEX idx_date (dateTake)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Insert sample data for testing (optional)
-- ============================================================

-- Sample instructor account (password: instructor123)
INSERT INTO accounts (name, username, password, actor) VALUES
    ('John Instructor', 'instructor1', '$2a$10$YourHashedPasswordHere', 'instructor');

-- Sample student accounts (password: student123)
INSERT INTO accounts (name, username, password, actor, section) VALUES
                                                                    ('Alice Student', 'student1', '$2a$10$YourHashedPasswordHere', 'student', 'BSCS-1A'),
                                                                    ('Bob Student', 'student2', '$2a$10$YourHashedPasswordHere', 'student', 'BSCS-1A');

-- ============================================================
-- Database schema creation completed successfully
-- ============================================================
