# 🎓 LearNova System - Modern Learning Management System

<div align="center">

![LearNova Logo](https://via.placeholder.com/150x150/3b82f6/ffffff?text=LearNova)

**A professional, modern Learning Management System for educators and students**

[![Node.js](https://img.shields.io/badge/Node.js-v14+-green.svg)](https://nodejs.org/)
[![MySQL](https://img.shields.io/badge/MySQL-v5.7+-blue.svg)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Features](#-features) • [Installation](#-installation) • [Usage](#-usage) • [Documentation](#-documentation)

</div>

---

## 📖 About

LearNova is a comprehensive Learning Management System designed to streamline the educational experience for both instructors and students. With an intuitive interface and robust features, it makes creating, managing, and taking quizzes effortless.

### ✨ Key Highlights

- 🎨 **Modern, Professional Design** - Clean UI with smooth animations
- 🔒 **Secure Authentication** - Password hashing with bcrypt
- 📊 **Real-time Analytics** - Track student performance and progress
- 📱 **Fully Responsive** - Works seamlessly on all devices
- ⚡ **Fast & Reliable** - Built with Node.js and optimized MySQL
- 🎯 **User-Friendly** - Intuitive interface for all user levels

---

## 🚀 Features

### For Instructors

- ✅ Create and manage subjects
- ✅ Design custom quizzes with multiple question types
- ✅ Upload images for quiz questions
- ✅ Set time limits and quiz codes
- ✅ View student enrollments
- ✅ Track student performance with detailed analytics
- ✅ Filter results by subject and section
- ✅ Export and analyze quiz statistics

### For Students

- ✅ Browse and enroll in available subjects
- ✅ Take quizzes with timer functionality
- ✅ View detailed results and performance history
- ✅ Track progress across multiple subjects
- ✅ Earn achievements for high scores
- ✅ Access enrolled courses dashboard

### System Features

- ✅ Secure HTTPS connection
- ✅ Real-time data updates
- ✅ Responsive design for mobile and desktop
- ✅ Input validation and sanitization
- ✅ Error handling and user feedback
- ✅ Session management
- ✅ Database optimization with indexes

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MySQL](https://www.mysql.com/) (v5.7 or higher) or [XAMPP](https://www.apachefriends.org/)
- Modern web browser (Chrome, Firefox, Edge, Safari)
- OpenSSL (for SSL certificate generation)

---

## 💻 Installation

### 1. Clone or Download the Repository

```bash
cd c:\xampp\htdocs
git clone https://github.com/yourusername/LearNovaSystem.git
cd LearNovaSystem\LearNovaSystem
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Database

1. Start MySQL server (via XAMPP or standalone)
2. Create the database:
   ```sql
   CREATE DATABASE learnova_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Import the schema:
   ```bash
   mysql -u root -p learnova_system < database_schema.sql
   ```

### 4. Configure Environment

Edit `.env` file with your database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=learnova_system
PORT=5000
```

### 5. Generate SSL Certificates

```bash
cd certs
openssl req -x509 -newkey rsa:4096 -keyout cert.key -out cert.pem -days 365 -nodes
```

### 6. Start the Server

```bash
npm start
```

or for development with auto-reload:

```bash
npm run dev
```

### 7. Access the Application

Open your browser and navigate to:
```
https://localhost:5000
```

---

## 📚 Usage

### Creating an Instructor Account

1. Go to the homepage
2. Click the "Register" tab
3. Select "Instructor" as role
4. Complete the registration form
5. Login with your credentials

### Creating a Subject

1. Login as an instructor
2. Click "Create New Subject"
3. Enter subject name and description
4. Click "Add Subject"

### Creating a Quiz

1. View your subject from the dashboard
2. Click "Create Quiz"
3. Fill in quiz details:
   - Quiz title
   - Quiz code (for students to access)
   - Section
4. Add questions with optional images
5. Save the quiz

### Student Enrollment

1. Login as a student
2. Click "Browse All Subjects"
3. Find a subject and click "Enroll Now"
4. View quizzes in "My Subjects" tab

### Taking a Quiz

1. Go to enrolled subject
2. Click on a quiz
3. Enter the quiz code
4. Complete all questions
5. Submit to see results

---

## 🏗️ Project Structure

```
LearNovaSystem/
├── server.js              # Main server application
├── package.json           # Project dependencies
├── .env                   # Environment configuration
├── .env.example           # Environment template
├── database_schema.sql    # Database setup script
├── SETUP_INSTRUCTIONS.md  # Detailed setup guide
├── README.md             # This file
│
├── certs/                # SSL certificates
│   ├── cert.pem
│   └── cert.key
│
├── utils/                # Utility modules
│   ├── db.js            # Database connection pool
│   ├── validation.js    # Input validation & sanitization
│   └── mailer.js        # Email utilities (optional)
│
├── public/              # Static assets
│   ├── modern-theme.css # Main stylesheet
│   ├── dashboard.css    # Dashboard styles
│   ├── nav.css          # Navigation styles
│   └── ...             # Other component styles
│
└── views/              # HTML pages
    ├── index.html      # Landing/Login page
    ├── about.html      # About page
    │
    ├── instructor/     # Instructor pages
    │   ├── instructor_home.html
    │   ├── subjects_dashboard.html
    │   ├── create_quiz.html
    │   ├── edit_quiz.html
    │   ├── recent_activity.html
    │   └── subject_creator.html
    │
    └── student/        # Student pages
        ├── student_home.html
        ├── subject_board.html
        ├── student_take.html
        └── my_results.html
```

---

## 🗄️ Database Schema

### Tables

- **accounts** - User authentication and profiles
- **subjects** - Courses created by instructors
- **quizzes** - Quiz questions and settings
- **student_enrollments** - Student course registrations
- **my_result** - Student quiz results
- **recent_activity** - Instructor activity dashboard

For detailed schema information, see `database_schema.sql`.

---

## 🔒 Security

- ✅ Password hashing with bcrypt
- ✅ Input validation and sanitization
- ✅ SQL injection prevention with parameterized queries
- ✅ XSS protection
- ✅ HTTPS encryption
- ✅ Secure session management
- ✅ CORS configuration

---

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL2** - Database driver
- **bcryptjs** - Password hashing
- **dotenv** - Environment management
- **multer** - File upload handling

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling with custom design system
- **Vanilla JavaScript** - Client-side logic
- **Font Awesome** - Icons
- **Inter Font** - Typography

---

## 📊 API Endpoints

### Authentication
- `POST /api/register` - Create new account
- `POST /api/login` - User login

### Subjects
- `GET /api/subjects/:instructor` - Get instructor's subjects
- `GET /api/all_subjects` - Get all subjects
- `POST /api/subjects` - Create new subject
- `DELETE /api/subjects/:id` - Delete subject

### Quizzes
- `POST /api/save_quiz` - Create new quiz
- `GET /api/quiz/:code` - Get quiz by code
- `GET /api/subject_quizzes/:subjectName` - Get quizzes for subject

### Enrollments
- `POST /api/enroll` - Enroll in subject
- `DELETE /api/unenroll/:username/:subjectId` - Unenroll from subject
- `GET /api/enrolled_subjects/:username` - Get student enrollments

### Results
- `POST /api/save_result` - Save quiz result
- `GET /api/get_results/:username` - Get student results
- `GET /api/recent_activity` - Get instructor activity feed

### Statistics
- `GET /api/instructor_statistics/:instructor` - Get instructor dashboard stats
- `GET /api/student_statistics/:username` - Get student dashboard stats

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Your Name** - *Initial work*

---

## 🙏 Acknowledgments

- Font Awesome for icons
- Inter font by Rasmus Andersson
- Express.js community
- MySQL team
- All contributors and testers

---

## 📞 Support

For issues, questions, or suggestions:

- 📧 Email: support@learnova.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/LearNovaSystem/issues)
- 📖 Documentation: See `SETUP_INSTRUCTIONS.md`

---

## 🔮 Future Enhancements

- [ ] Real-time notifications
- [ ] Live quiz sessions
- [ ] Video integration
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Grade book feature
- [ ] Discussion forums
- [ ] File sharing
- [ ] Calendar integration
- [ ] Multi-language support

---

## 📈 Changelog

### Version 1.0.0 (November 2025)
- ✨ Initial release
- ✅ Complete authentication system
- ✅ Subject management
- ✅ Quiz creation and taking
- ✅ Result tracking
- ✅ Student enrollment system
- ✅ Responsive design
- ✅ Real-time statistics

---

<div align="center">

**Made with ❤️ for educators and students worldwide**

⭐ Star us on GitHub if you find this helpful!

</div>
