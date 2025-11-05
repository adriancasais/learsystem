# 📚 LearNova System - Complete Setup Instructions

## 🎯 Overview
LearNova is a modern, professional Learning Management System (LMS) designed for educators and students. It provides quiz creation, student enrollment, result tracking, and comprehensive analytics in an elegant interface.

---

## 📋 System Requirements

### Required Software:
- **Node.js** v14 or higher ([Download](https://nodejs.org/))
- **MySQL** v5.7 or higher (or **XAMPP** with MySQL)
- **Web Browser** (Chrome, Firefox, Edge, or Safari - latest version recommended)
- **SSL Certificates** (self-signed for development, valid for production)

### Recommended Specifications:
- **RAM**: 4GB minimum, 8GB recommended
- **Disk Space**: 500MB free space
- **Network**: Stable internet connection for package installation

---

## 🚀 Installation Steps

### Step 1: Install Prerequisites

#### Windows (using XAMPP):
1. Download and install XAMPP from [apachefriends.org](https://www.apachefriends.org/)
2. Start Apache and MySQL from XAMPP Control Panel
3. Download and install Node.js from [nodejs.org](https://nodejs.org/)
4. Verify installation by opening Command Prompt:
   ```bash
   node --version
   npm --version
   ```

#### Linux/Mac:
1. Install Node.js:
   ```bash
   # Ubuntu/Debian
   sudo apt update
   sudo apt install nodejs npm mysql-server
   
   # Mac (using Homebrew)
   brew install node mysql
   ```

### Step 2: Database Setup

1. **Access MySQL**:
   - Open phpMyAdmin at `http://localhost/phpmyadmin`
   - OR use MySQL command line:
     ```bash
     mysql -u root -p
     ```

2. **Create Database**:
   ```sql
   CREATE DATABASE learnova_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. **Import Schema**:
   - Navigate to the project folder
   - Import the database schema:
     ```bash
     mysql -u root -p learnova_system < database_schema.sql
     ```
   - OR in phpMyAdmin:
     - Select `learnova_system` database
     - Click "Import" tab
     - Choose `database_schema.sql` file
     - Click "Go"

4. **Verify Tables Created**:
   ```sql
   USE learnova_system;
   SHOW TABLES;
   ```
   You should see: `accounts`, `subjects`, `quizzes`, `student_enrollments`, `my_result`, `recent_activity`

### Step 3: Project Installation

1. **Navigate to Project Directory**:
   ```bash
   cd c:\xampp\htdocs\LearNovaSystem\LearNovaSystem
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment**:
   - Edit the `.env` file in the project root
   - Update database credentials:
     ```env
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_mysql_password
     DB_NAME=learnova_system
     ```

### Step 4: SSL Certificate Setup

#### Development (Self-Signed Certificate):

**Windows:**
```powershell
cd certs
openssl req -x509 -newkey rsa:4096 -keyout cert.key -out cert.pem -days 365 -nodes
```

**Linux/Mac:**
```bash
cd certs
openssl req -x509 -newkey rsa:4096 -keyout cert.key -out cert.pem -days 365 -nodes
```

### Step 5: Start the Server

1. **Start the application**:
   ```bash
   npm start
   ```

2. **For Development (with auto-restart)**:
   ```bash
   npm run dev
   ```

3. **Access the Application**:
   - Open your browser
   - Navigate to `https://localhost:5000`
   - Accept the security warning (for self-signed certificates)

---

## 🔧 Troubleshooting

### Issue: "Cannot connect to database"
**Solution**:
- Verify MySQL is running (check XAMPP Control Panel)
- Check database credentials in `.env` file
- Ensure database `learnova_system` exists

### Issue: "Port 5000 already in use"
**Solution**:
- Change PORT in `.env` file to different number (e.g., 5001)

### Issue: "SSL certificate error"
**Solution**:
- Click "Advanced" → "Proceed to localhost" in browser
- Regenerate certificates following Step 4

### Issue: "Module not found" errors
**Solution**:
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 🎉 Success!

You're all set! The LearNova System is now running on your machine.

**Next Steps**:
1. Create your first instructor account
2. Set up some subjects
3. Create quizzes
4. Invite students to enroll

**Happy Learning! 📚🎓**

## Common Issues

### Issue: "Foreign key constraint fails"
**Solution:** Make sure the `subjects` table exists and has a `subject_id` column

### Issue: "student_enrollments table already exists"
**Solution:** Drop and recreate it, or modify the SQL to use `CREATE TABLE IF NOT EXISTS`

### Issue: Students can't see subjects
**Solution:** Make sure instructors have created subjects first via their dashboard

### Issue: 404 on student_board.html
**Solution:** Restart the server after adding the new route
