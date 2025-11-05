require("dotenv").config();


if (process.env.NODE_ENV !== "production") {
    console.log("📧 GMAIL_ADDRESS =", process.env.GMAIL_ADDRESS);
}

const otpStorage = {}; // { "email@gmail.com": "123456" }
const express = require("express");
const fs = require("fs");
const path = require("path");
const https = require("https");
const os = require("os");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const cors = require("cors");
const pool = require("./utils/db.js");
const {
    sanitizeString,
    validateUsername,
    validatePassword,
    validateName,
    validateSection,
    validateQuizCode,
    validateSubjectName,
    validateScore,
    validateDate,
    validateTime,
    validateRequiredFields,
    validateFileUpload,
    createErrorResponse,
    createSuccessResponse
} = require("./utils/validation.js");

const app = express();

// ✅ Serve all static files from 'views' and 'public' folders
// ✅ Make views folder publicly accessible
app.use("/views", express.static(path.join(__dirname, "views")));
app.use(express.static(path.join(__dirname, 'public')));



function isSuspiciousEmail(email) {
    const localPart = email.split('@')[0];

    // Check if local part is too short or too long
    if (localPart.length < 5 || localPart.length > 50) return true;

    // Check if local part contains excessive numbers/random characters
    if (/(?:\d{8,})/.test(localPart)) return true;

    return false;
}

// ✅ Serve all HTML/CSS/JS files from /public
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json({ limit: "10mb" }));
app.use(cors());

(async () => {
    const connection = await pool.getConnection();
    try {
        const [adminExists] = await connection.query(
            "SELECT * FROM accounts WHERE username = 'admin'"
        );
        if (adminExists.length === 0) {
            const bcrypt = require("bcryptjs");
            const hashed = await bcrypt.hash("admin123", 10);
            await connection.query(
                "INSERT INTO accounts (name, username, password, actor, is_approved) VALUES (?, ?, ?, ?, ?)",
                ["Administrator", "admin", hashed, "admin", 1]
            );
            console.log("✅ Default admin account created (admin / admin123)");
        } else {
            console.log("ℹ️ Admin account already exists");
        }
    } finally {
        connection.release();
    }
})();


// Request logging middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error("❌ Server Error:", err);
    res.status(500).json({
        success: false,
        error: "Internal server error. Please try again later."
    });
});

// Serve static files
app.use("/public", express.static(path.join(__dirname, "public")));
app.use("/routes", express.static(path.join(__dirname, "routes")));

// Routes
app.get("/", (_, res) => res.sendFile(path.join(__dirname, "views", "index.html")));
app.get("/index.html", (_, res) => res.sendFile(path.join(__dirname, "views", "index.html")));
app.get("/about.html", (_, res) => res.sendFile(path.join(__dirname, "views", "about.html")));

app.get("/student_home.html", (_, res) => res.sendFile(path.join(__dirname, "views",  "student", "student_home.html")));
app.get("/student_take.html", (_, res) => res.sendFile(path.join(__dirname, "views", "student","student_take.html")));
app.get("/student_board.html", (_, res) => res.sendFile(path.join(__dirname, "views", "student", "subject_board.html")));
app.get("/subject_board.html", (_, res) => res.sendFile(path.join(__dirname, "views", "student", "subject_board.html")));
app.get("/my_results.html", (_, res) => res.sendFile(path.join(__dirname, "views", "student", "my_results.html")));
app.get("/enroll_course.html", (_, res) => res.sendFile(path.join(__dirname, "views", "student", "enroll_course.html")));
app.get("/student_settings.html", (_, res) => res.sendFile(path.join(__dirname, "views", "student", "student_settings.html")));

app.get("/instructor_dashboard.html", (_, res) => res.sendFile(path.join(__dirname, "views", "instructor", "subjects_dashboard.html")));
app.get("/instructor_home.html", (_, res) => res.sendFile(path.join(__dirname, "views", "instructor", "instructor_home.html")));
app.get("/instructor/index.html", (_, res) => {
    res.sendFile(path.join(__dirname, "views", "instructor", "index.html"));
});
// ✅ Serve the instructor total student page
app.get("/total_student.html", (_, res) => {
    res.sendFile(path.join(__dirname, "views", "instructor", "total_student.html"));
});

app.get("/subject_creator.html", (_, res) => res.sendFile(path.join(__dirname, "views", "instructor", "subject_creator.html")));
app.get("/subjects_dashboard.html", (_, res) => res.sendFile(path.join(__dirname, "views", "instructor", "subjects_dashboard.html")));

app.get("/create_quiz.html", (_, res) => res.sendFile(path.join(__dirname, "views", "instructor", "create_quiz.html")));
app.get("/edit_quiz.html", (_, res) => res.sendFile(path.join(__dirname, "views", "instructor", "edit_quiz.html")));
app.get("/recent_activity.html", (_, res) => res.sendFile(path.join(__dirname, "views", "instructor", "recent_activity.html")));

/* ======================================================
   👤 ACCOUNT ENDPOINTS: REGISTER + LOGIN
====================================================== */

// Register
app.post("/api/register", async (req, res) => {
    try {
        const { name, section, username, password, actor } = req.body;

        // Validate required fields
        const requiredValidation = validateRequiredFields(req.body, ['name', 'username', 'password', 'actor']);
        if (!requiredValidation.valid) {
            return res.status(400).json(createErrorResponse(requiredValidation.error));
        }

        // Validate name
        const nameValidation = validateName(name);
        if (!nameValidation.valid) {
            return res.status(400).json(createErrorResponse(nameValidation.error));
        }

        // validate Gmail format
        if (!username.endsWith("@gmail.com")) {
            return res.status(400).json(createErrorResponse("Please use a valid Gmail address."));
        }


        // Validate password
        const passwordValidation = validatePassword(password);
        if (!passwordValidation.valid) {
            return res.status(400).json(createErrorResponse(passwordValidation.error));
        }

        // Validate actor
        if (!['student', 'instructor'].includes(actor)) {
            return res.status(400).json(createErrorResponse("Invalid user role"));
        }

        // Validate section for students
        if (actor === 'student') {
            if (!section) {
                return res.status(400).json(createErrorResponse("Section is required for students"));
            }
            const sectionValidation = validateSection(section);
            if (!sectionValidation.valid) {
                return res.status(400).json(createErrorResponse(sectionValidation.error));
            }
        }

        const connection = await pool.getConnection();
        try {
            // Check if Gmail OR Name already exists
            const [existing] = await connection.query(
                "SELECT * FROM accounts WHERE username = ? OR name = ?",
                [sanitizeString(username), sanitizeString(name)]
            );

            if (existing.length > 0) {
                const existingUser = existing[0];

                if (existingUser.username === username) {
                    return res.status(400).json(createErrorResponse("That Gmail account is already registered. Please use another Gmail."));
                }

                if (existingUser.name.toLowerCase() === name.toLowerCase()) {
                    return res.status(400).json(createErrorResponse("That name is already registered. Please use your full name or add a middle initial."));
                }
            }


            // Hash password
            const hashed = await bcrypt.hash(password, 10);

            // Insert new account
            if (actor === "student") {
                await connection.query(
                    "INSERT INTO accounts (name, section, username, password, actor) VALUES (?, ?, ?, ?, ?)",
                    [sanitizeString(name), sanitizeString(section), sanitizeString(username), hashed, actor]
                );
            } else {
                await connection.query(
                    "INSERT INTO accounts (name, username, password, actor) VALUES (?, ?, ?, ?)",
                    [sanitizeString(name), sanitizeString(username), hashed, actor]
                );
            }

            console.log(`✅ New ${actor} registered: ${username}`);
            res.json(createSuccessResponse(null, "Account created successfully"));
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error registering user:", err);
        res.status(500).json(createErrorResponse("Unable to complete registration at this time. Please try again later."));
    }
});


// Login
app.post("/api/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        // Validate required fields
        if (!username || !password) {
            return res.status(400).json(createErrorResponse("Gmail and password are required."));
        }

        // Validate Gmail format
        if (!username.endsWith("@gmail.com")) {
            return res.status(400).json(createErrorResponse("Please enter a valid Gmail address."));
        }

        const connection = await pool.getConnection();
        try {
            // Get user by Gmail
            const [rows] = await connection.query(
                "SELECT * FROM accounts WHERE username = ?",
                [sanitizeString(username)]
            );

            if (rows.length === 0) {
                return res.status(401).json(createErrorResponse("Invalid Gmail or password."));
            }

            const user = rows[0]; // ✅ user is now defined

            // Check if approved (non-admin users)
            if (user.actor !== "admin" && user.is_approved !== 1) {
                return res.status(403).json(createErrorResponse("Your account is pending admin approval."));
            }

            // Compare password
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json(createErrorResponse("Invalid Gmail or password."));
            }

            console.log(`✅ User logged in: ${username} (${user.actor})`);

            // Return user data
            res.json({
                success: true,
                message: "Login successful",
                user: {
                    username: user.username,
                    actor: user.actor,
                    section: user.actor === "student" ? user.section || null : null,
                    name: user.name || null
                },
            });
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error during login:", err);
        res.status(500).json(createErrorResponse("Unable to process login at this time. Please try again later."));
    }
});


/* ======================================================
   📧 EMAIL VERIFICATION CODE (Send Gmail Code)
====================================================== */
const nodemailer = require("nodemailer");

// Temporary storage for codes (optional: can move to DB)
const verificationCodes = new Map();

// 🚨 ITO ANG IPALIT MO (Simula) 🚨

app.post("/api/send-code", async (req, res) => {
    try {
        const { email } = req.body;

        // 1. Basic Gmail Format Check
        if (!email || !email.endsWith("@gmail.com")) {
            return res.status(400).json(createErrorResponse("Please use a valid Gmail address."));
        }

        // 2. 🌟 BAGONG LOGIC: Check for obviously suspicious email patterns
        if (isSuspiciousEmail(email)) {
            console.log(`❌ Blocked suspicious email attempt: ${email}`);
            return res.status(400).json(createErrorResponse("The email address appears to be invalid or non-existent. Please double-check your input."));
        }

        // 3. Check if account already exists
        const connection = await pool.getConnection();
        try {
            const [existing] = await connection.query(
                "SELECT * FROM accounts WHERE username = ?",
                [email]
            );

            // ✅ If Gmail already registered, don't send verification code
            if (existing.length > 0) {
                return res.status(200).json({
                    success: false,
                    error: "You already have an account with this Gmail. Please log in instead.",
                    alreadyRegistered: true
                });
            }
        } finally {
            connection.release();
        }


        // 4. Generate and store code
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        verificationCodes.set(email, code);
        setTimeout(() => verificationCodes.delete(email), 5 * 60 * 1000);

        // 5. Gmail SMTP config
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.GMAIL_ADDRESS || process.env.GMAIL_USER,
                pass: process.env.GMAIL_PASSWORD || process.env.GMAIL_PASS
            }
        });

        const mailOptions = {
            from: `"LearNova Verification" <${process.env.GMAIL_ADDRESS || process.env.GMAIL_USER}>`,
            to: email,
            subject: "Your LearNova Verification Code",
            html: `
        <div style="font-family: Arial, sans-serif; line-height:1.5;">
            <h2>Verification Code</h2>
            <p>Hello! Your verification code is:</p>
            <h1 style="color:#2563eb;">${code}</h1>
            <p>This code will expire in 5 minutes.</p>
            <br/>
            <p>Thank you,<br/>The LearNova Team</p>
        </div>
    `
        };

        // 6. Send mail
        await transporter.sendMail(mailOptions);
        console.log(`📩 Verification code sent to ${email}: ${code}`);

        // 7. Success response
        res.json({ success: true, message: "Verification code sent successfully" });

    } catch (err) {
        console.error("❌ Error sending verification code:", err);

        // 🌟 BAGONG LOGIC: Check for non-existent email errors
        if (err.responseCode === 550 || err.responseCode === 553) {
            return res.status(400).json(createErrorResponse("The email address you entered does not appear to exist. Please check the spelling."));
        }

        res.status(500).json(createErrorResponse("Failed to send verification code. Please try again later."));
    }
});
// 🚨 ITO ANG IPALIT MO (Tapos) 🚨

// SEND OTP FOR FORGOT PASSWORD
app.post("/api/forgot-password/send", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || !email.endsWith("@gmail.com")) {
            return res.status(400).json(createErrorResponse("Please enter a valid Gmail address."));
        }

        const connection = await pool.getConnection();
        const [rows] = await connection.query("SELECT * FROM accounts WHERE username = ?", [email]);
        connection.release();

        if (rows.length === 0) {
            return res.status(404).json(createErrorResponse("No account found with that Gmail address."));
        }

        // Generate random 6-digit OTP
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        otpStorage[email] = code; // Store temporarily (you can store in Redis or DB for production)
        console.log(`🔐 OTP for ${email}: ${code}`);

        // Gmail SMTP config
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.GMAIL_ADDRESS || process.env.GMAIL_USER,
                pass: process.env.GMAIL_PASSWORD || process.env.GMAIL_PASS,
            },
        });

        // Email content
        const mailOptions = {
            from: `"LearNova Support" <${process.env.GMAIL_ADDRESS || process.env.GMAIL_USER}>`,
            to: email,
            subject: "LearNova Password Reset Code",
            html: `
    <div style="font-family: Arial, sans-serif; line-height:1.5;">
        <h2>Password Reset</h2>
        <p>Your password reset code is:</p>
        <h1 style="color:#2563eb;">${code}</h1>
        <p>This code will expire in 5 minutes.</p>
        <br/>
        <p>Thank you,<br/>The LearNova Team</p>
    </div>
  `,
        };

// SEND OTP FOR FORGOT PASSWORD
        app.post("/api/send-code", async (req, res) => {
            try {
                const { email } = req.body;
                if (!email || !email.endsWith("@gmail.com")) {
                    return res.status(400).json({ success: false, error: "Invalid Gmail address" });
                }

                const connection = await pool.getConnection();
                const [existing] = await connection.query(
                    "SELECT * FROM accounts WHERE username = ?",
                    [email]
                );
                connection.release();

                // ✅ If Gmail already registered, don't send verification code
                if (existing.length > 0) {
                    return res.status(200).json({
                        success: false,
                        error: "You already have an account with this Gmail. Please log in instead.",
                        alreadyRegistered: true
                    });
                }

                // ✅ Generate 6-digit random code
                const code = Math.floor(100000 + Math.random() * 900000).toString();

                // Save to memory (expires in 5 minutes)
                verificationCodes.set(email, code);
                setTimeout(() => verificationCodes.delete(email), 5 * 60 * 1000);

                // Gmail SMTP config
                const transporter = nodemailer.createTransport({
                    service: "gmail",
                    auth: {
                        user: process.env.GMAIL_ADDRESS || process.env.GMAIL_USER,
                        pass: process.env.GMAIL_PASSWORD || process.env.GMAIL_PASS
                    }
                });

                const mailOptions = {
                    from: `"LearNova Verification" <${process.env.GMAIL_ADDRESS || process.env.GMAIL_USER}>`,
                    to: email,
                    subject: "Your LearNova Verification Code",
                    html: `
        <div style="font-family: Arial, sans-serif; line-height:1.5;">
          <h2>Verification Code</h2>
          <p>Hello! Your verification code is:</p>
          <h1 style="color:#2563eb;">${code}</h1>
          <p>This code will expire in 5 minutes.</p>
          <br/>
          <p>Thank you,<br/>The LearNova Team</p>
        </div>
      `
                };

                await transporter.sendMail(mailOptions);
                console.log(`📩 Verification code sent to ${email}: ${code}`);

                res.json({ success: true, message: "Verification code sent successfully" });
            } catch (err) {
                console.error("❌ Error sending verification code:", err);
                res.status(500).json({ success: false, error: "Failed to send verification code" });
            }
        });

// Send email
        await transporter.sendMail(mailOptions);
        console.log(`📩 Password reset code sent to ${email}`);


        res.json({ success: true, message: "OTP sent to your Gmail address." });
    } catch (err) {
        console.error("❌ Error sending reset code:", err);
        res.status(500).json(createErrorResponse("Unable to send reset code."));
    }
});

// VERIFY OTP FOR FORGOT PASSWORD
app.post("/api/forgot-password/verify", (req, res) => {
    const { email, code } = req.body;

    if (!otpStorage[email] || otpStorage[email] !== code) {
        return res.status(400).json(createErrorResponse("Invalid or expired code."));
    }

    res.json({ success: true, message: "OTP verified. You may now reset your password." });
});


// RESET PASSWORD
app.post("/api/forgot-password/reset", async (req, res) => {
    try {
        const { email, code, newPassword } = req.body;

        if (!otpStorage[email] || otpStorage[email] !== code) {
            return res.status(400).json(createErrorResponse("Invalid or expired code."));
        }

        const hashed = await bcrypt.hash(newPassword, 10);
        const connection = await pool.getConnection();
        await connection.query("UPDATE accounts SET password = ? WHERE username = ?", [hashed, email]);
        connection.release();

        delete otpStorage[email]; // remove used code

        res.json({ success: true, message: "Password reset successfully! You can now log in." });
    } catch (err) {
        console.error("❌ Error resetting password:", err);
        res.status(500).json(createErrorResponse("Unable to reset password."));
    }
});



app.post("/api/verify-code", (req, res) => {
    const { email, code } = req.body;

    const savedCode = verificationCodes.get(email);
    if (!savedCode) {
        return res.status(400).json({ success: false, error: "Verification code expired or not found" });
    }

    if (savedCode !== code) {
        return res.status(400).json({ success: false, error: "Invalid verification code" });
    }

    res.json({ success: true, message: "Email verified successfully" });
});

/* ======================================================
   🛡️ ADMIN DASHBOARD: Approve or Reject Accounts
====================================================== */

// Get all pending accounts


app.get("/api/admin/pending", async (req, res) => {
    const connection = await pool.getConnection();
    try {
        const [rows] = await connection.query(
            "SELECT id, name, username, actor, section, is_approved FROM accounts WHERE actor != 'admin'"
        );
        res.json(rows);
    } finally {
        connection.release();
    }
});

// Approve or reject user
app.post("/api/admin/update-status", async (req, res) => {
    const { id, approve } = req.body;
    const connection = await pool.getConnection();
    try {
        await connection.query(
            "UPDATE accounts SET is_approved = ? WHERE id = ?",
            [approve ? 1 : 0, id]
        );
        res.json({ success: true, message: approve ? "User approved ✅" : "User rejected ❌" });
    } finally {
        connection.release();
    }
});

app.get("/admin_dashboard.html", (_, res) =>
    res.sendFile(path.join(__dirname, "views", "admin_dashboard.html"))
);


/* ======================================================
   🔐 CHANGE PASSWORD
====================================================== */
app.post("/api/change_password", async (req, res) => {
    try {
        const { username, currentPassword, newPassword } = req.body;

        // Validate required fields
        if (!username || !currentPassword || !newPassword) {
            return res.status(400).json(createErrorResponse("All fields are required"));
        }

        // Validate new password
        const passwordValidation = validatePassword(newPassword);
        if (!passwordValidation.valid) {
            return res.status(400).json(createErrorResponse(passwordValidation.error));
        }

        const connection = await pool.getConnection();
        try {
            // Get current user data
            const [rows] = await connection.query(
                "SELECT * FROM accounts WHERE username = ?",
                [sanitizeString(username)]
            );

            if (rows.length === 0) {
                return res.status(404).json(createErrorResponse("User not found"));
            }

            const user = rows[0];

            // Verify current password
            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                return res.status(401).json(createErrorResponse("Current password is incorrect"));
            }

            // Check if new password is same as current
            const isSamePassword = await bcrypt.compare(newPassword, user.password);
            if (isSamePassword) {
                return res.status(400).json(createErrorResponse("New password must be different from current password"));
            }

            // Hash new password
            const hashedPassword = await bcrypt.hash(newPassword, 10);

            // Update password
            await connection.query(
                "UPDATE accounts SET password = ? WHERE username = ?",
                [hashedPassword, sanitizeString(username)]
            );

            console.log(`✅ Password changed for user: ${username}`);
            res.json(createSuccessResponse(null, "Password changed successfully"));
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error changing password:", err);
        res.status(500).json(createErrorResponse("Unable to change password at this time. Please try again later."));
    }
});

app.post("/api/save_result", async (req, res) => {
    try {
        const { instructor, student, section, quiz_title, subject, score, totalItems, dateTake, timeTake } = req.body;

        // ✅ Replace 'average' with 'totalItems'
        if (!instructor || !student || !quiz_title || score == null || totalItems == null || !dateTake || !timeTake) {
            return res.status(400).json({ success: false, error: "Missing required fields" });
        }

        const connection = await pool.getConnection();
        try {
            await connection.query(
                `INSERT INTO my_result (username, section, quiz_title, subject, score, average, dateTake, timeTake)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [student, section || "", quiz_title, subject || "", score, totalItems, dateTake, timeTake]
            );

            await connection.query(
                `INSERT INTO recent_activity (instructor, student, section, quiz_title, subject, score, average, dateTake, timeTake)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [instructor, student, section || "", quiz_title, subject || "", score, totalItems, dateTake, timeTake]
            );

            res.json({ success: true, message: "Result saved successfully" });
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error saving result:", err);
        res.status(500).json({ success: false, error: "Server error saving result" });
    }
});




/* ======================================================
   � INSTRUCTOR DASHBOARD STATISTICS
====================================================== */

app.get("/api/instructor_statistics/:instructor", async (req, res) => {
    try {
        const { instructor } = req.params;
        const connection = await pool.getConnection();
        const [[{ totalStudents }]] = await connection.query(
            `
  SELECT COUNT(DISTINCT e.student_username) AS totalStudents
  FROM student_enrollments e
  JOIN subjects s ON e.subject_id = s.subject_id
  WHERE s.instructor = ?
  `,
            [instructor]
        );

        try {
            // Total subjects created by instructor
            const [subjectsCount] = await connection.query(
                "SELECT COUNT(*) as total FROM subjects WHERE instructor = ?",
                [instructor]
            );

            // Total students enrolled in instructor's subjects
            const [studentsCount] = await connection.query(
                `SELECT COUNT(DISTINCT se.student_username) as total
                 FROM student_enrollments se
                          JOIN subjects s ON se.subject_id = s.subject_id
                 WHERE s.instructor = ?`,
                [instructor]
            );

            // Total quizzes created by instructor
            const [quizzesCount] = await connection.query(
                `SELECT COUNT(DISTINCT quiz_title) as total
                 FROM quizzes
                 WHERE username = ?`,
                [instructor]
            );

            // Average class performance (from recent_activity)
            const [avgPerformance] = await connection.query(
                `SELECT AVG((score / average) * 100) as avg_percentage
                 FROM recent_activity
                 WHERE instructor = ? AND average > 0`,
                [instructor]
            );

            res.json({
                totalSubjects: subjectsCount[0]?.total || 0,
                totalStudents: studentsCount[0]?.total || 0,
                totalQuizzes: quizzesCount[0]?.total || 0,
                avgPerformance: avgPerformance[0]?.avg_percentage
                    ? Math.round(avgPerformance[0].avg_percentage)
                    : 0
            });
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error fetching instructor statistics:", err);
        res.status(500).json({ error: "Server error fetching statistics" });
    }
});

/* ======================================================
   � STUDENT DASHBOARD STATISTICS
====================================================== */

app.get("/api/student_statistics/:username", async (req, res) => {
    try {
        const { username } = req.params;
        const connection = await pool.getConnection();
        try {
            // Total enrolled subjects
            const [enrolledCount] = await connection.query(
                "SELECT COUNT(*) as total FROM student_enrollments WHERE student_username = ?",
                [username]
            );

            // Total quizzes taken
            const [quizzesTaken] = await connection.query(
                "SELECT COUNT(*) as total FROM my_result WHERE username = ?",
                [username]
            );

            // Average score
            const [avgScore] = await connection.query(
                `SELECT AVG((score / average) * 100) as avg_percentage
                 FROM my_result
                 WHERE username = ? AND average > 0`,
                [username]
            );

            res.json({
                enrolledSubjects: enrolledCount[0]?.total || 0,
                quizzesTaken: quizzesTaken[0]?.total || 0,
                avgScore: avgScore[0]?.avg_percentage
                    ? Math.round(avgScore[0].avg_percentage)
                    : 0
            });
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error fetching student statistics:", err);
        res.status(500).json({ error: "Server error fetching statistics" });
    }
});

/* ======================================================
   ��📚 STUDENT ENROLLMENT ENDPOINTS
====================================================== */

// Get all available subjects (for browsing)
app.get("/api/all_subjects", async (req, res) => {
    try {
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.query(
                "SELECT s.*, a.username as instructor_name FROM subjects s LEFT JOIN accounts a ON s.instructor = a.username ORDER BY s.created_at DESC"
            );
            res.json(rows);
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error fetching all subjects:", err);
        res.status(500).json({ error: "Server error fetching subjects" });
    }
});

// Get enrolled subjects for a student
app.get("/api/enrolled_subjects/:username", async (req, res) => {
    try {
        const { username } = req.params;
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.query(
                `SELECT s.*, e.enrolled_at, a.username as instructor_name
                 FROM student_enrollments e
                          JOIN subjects s ON e.subject_id = s.subject_id
                          LEFT JOIN accounts a ON s.instructor = a.username
                 WHERE e.student_username = ?
                 ORDER BY e.enrolled_at DESC`,
                [username]
            );
            res.json(rows);
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error fetching enrolled subjects:", err);
        res.status(500).json({ error: "Server error fetching enrolled subjects" });
    }
});

/* ======================================================
   📊 GET STUDENT RESULTS
====================================================== */
app.post("/api/save_result", async (req, res) => {
    try {
        const { instructor, student, section, quiz_title, subject, score, totalItems, dateTake, timeTake } = req.body;

        // ✅ FIXED: use totalItems instead of average
        if (!instructor || !student || !quiz_title || score == null || totalItems == null || !dateTake || !timeTake) {
            return res.status(400).json({ success: false, error: "Missing required fields" });
        }

        const connection = await pool.getConnection();
        try {
            // ✅ save totalItems as 'average' column (since database column name is 'average')
            await connection.query(
                `INSERT INTO my_result (username, section, quiz_title, subject, score, average, dateTake, timeTake)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [student, section || "", quiz_title, subject || "", score, totalItems, dateTake, timeTake]
            );

            await connection.query(
                `INSERT INTO recent_activity (instructor, student, section, quiz_title, subject, score, average, dateTake, timeTake)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [instructor, student, section || "", quiz_title, subject || "", score, totalItems, dateTake, timeTake]
            );

            res.json({ success: true, message: "Result saved successfully" });
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error saving result:", err);
        res.status(500).json({ success: false, error: "Server error saving result" });
    }
});



// Enroll student in a subject
app.post("/api/enroll", async (req, res) => {
    try {
        const { student_username, subject_id, instructor_username } = req.body;
        if (!student_username || !subject_id || !instructor_username) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const connection = await pool.getConnection();
        try {
            // Check if already enrolled
            const [existing] = await connection.query(
                "SELECT * FROM student_enrollments WHERE student_username = ? AND subject_id = ?",
                [student_username, subject_id]
            );

            if (existing.length > 0) {
                return res.status(400).json({ error: "Already enrolled in this subject" });
            }

            await connection.query(
                "INSERT INTO student_enrollments (student_username, subject_id, instructor_username) VALUES (?, ?, ?)",
                [student_username, subject_id, instructor_username]
            );

            res.json({ success: true, message: "Successfully enrolled in subject" });
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error enrolling student:", err);
        res.status(500).json({ error: "Server error enrolling student" });
    }
});

// Unenroll from a subject
app.delete("/api/unenroll/:username/:subjectId", async (req, res) => {
    try {
        const { username, subjectId } = req.params;
        const connection = await pool.getConnection();
        try {
            await connection.query(
                "DELETE FROM student_enrollments WHERE student_username = ? AND subject_id = ?",
                [username, subjectId]
            );
            res.json({ success: true, message: "Successfully unenrolled from subject" });
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error unenrolling student:", err);
        res.status(500).json({ error: "Server error unenrolling student" });
    }
});

// Get quizzes for a specific subject
app.get("/api/subject_quizzes/:subjectName", async (req, res) => {
    try {
        const { subjectName } = req.params;
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.query(
                `SELECT DISTINCT quiz_title, quiz_code, subject, username, MAX(id) as id
                 FROM quizzes
                 WHERE subject = ?
                 GROUP BY quiz_title, quiz_code, subject, username
                 ORDER BY id DESC`,
                [subjectName]
            );
            res.json(rows);
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error fetching subject quizzes:", err);
        res.status(500).json({ error: "Server error fetching quizzes" });
    }
});

/* ======================================================
   🧩 SECTION FILTER (for Instructor Recent Activity)
====================================================== */
app.get("/api/sections_by_instructor_subject", async (req, res) => {
    try {
        const { instructor, subject } = req.query;
        if (!instructor || !subject) {
            return res.status(400).json({ error: "Missing instructor or subject parameter" });
        }

        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.query(
                `SELECT DISTINCT section
                 FROM recent_activity
                 WHERE instructor = ? AND subject = ?
                 ORDER BY section ASC`,
                [instructor, subject]
            );
            res.json(rows);
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error fetching sections:", err);
        res.status(500).json({ error: "Server error fetching sections" });
    }
});

/* ======================================================
   🕒 RECENT ACTIVITY (Instructor Filter)
====================================================== */
app.get("/api/recent_activity", async (req, res) => {
    try {
        const { instructor, section } = req.query;
        if (!instructor) {
            return res.status(400).json({ error: "Instructor parameter is required" });
        }

        const connection = await pool.getConnection();
        try {
            let query = `
                SELECT instructor, student, section, quiz_title, subject, score, average, dateTake, timeTake
                FROM recent_activity
                WHERE instructor = ?
            `;
            const params = [instructor];

            if (section) {
                query += " AND section = ?";
                params.push(section);
            }

            query += " ORDER BY dateTake DESC, timeTake DESC";

            const [rows] = await connection.query(query, params);
            res.json(rows);
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error fetching recent activity:", err);
        res.status(500).json({ error: "Server error fetching recent activity" });
    }
});



/* ======================================================
   🧠 QUIZ FETCH (Used in student_take)
====================================================== */
app.get("/api/quiz/:code", async (req, res) => {
    try {
        const code = req.params.code;
        const { subject, section, student } = req.query;

        if (!subject || !section || !student) {
            return res.status(400).json({ error: "Missing subject, section, or student parameter" });
        }

        // ✅ Check if student already took this quiz
        const [alreadyTaken] = await pool.query(
            `SELECT * FROM my_result WHERE username = ? AND subject = ? 
             AND quiz_title IN (SELECT quiz_title FROM quizzes WHERE quiz_code = ?)`,
            [student, subject, code]
        );

        if (alreadyTaken.length > 0) {
            return res.status(403).json({
                error: "You have already taken this quiz. You cannot retake it.",
            });
        }

        const [rows] = await pool.query(
            `SELECT * FROM quizzes
             WHERE quiz_code = ?
               AND subject = ?
               AND (section = ? OR section = 'all')`,
            [code, subject, section]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: "No quiz found for this code, subject, and section." });
        }

        const quizzes = rows.map(q => ({
            ...q,
            image: q.image ? `data:image/png;base64,${q.image.toString("base64")}` : null
        }));

        res.json(quizzes);
    } catch (err) {
        console.error("❌ Error loading quiz:", err);
        res.status(500).json({ error: "Error loading quiz" });
    }
});



app.get("/api/subjects/:instructor", async (req, res) => {
    const { instructor } = req.params;
    try {
        const [rows] = await pool.query(
            "SELECT * FROM subjects WHERE instructor = ? ORDER BY created_at DESC",
            [instructor]
        );
        res.json(rows);
    } catch (err) {
        console.error("❌ Error fetching subjects:", err);
        res.status(500).json({ error: "Server error fetching subjects" });
    }
});

const upload = multer();

app.post("/api/save_quiz", upload.array("images"), async (req, res) => {
    try {
        // quizData contains metadata + questions
        const parsed = JSON.parse(req.body.quizData || '{}');
        const { username, quizName, quizSubject, subjectId, quizSection, quizCode, questions } = parsed;

        if (!username || !quizName || !quizSubject || !subjectId || !quizCode) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const connection = await pool.getConnection();
        try {
            const parsedQuestions = Array.isArray(questions) ? questions : [];

            // Insert each question as a row in quizzes table (per DB schema provided)
            for (let i = 0; i < parsedQuestions.length; i++) {
                const q = parsedQuestions[i];
                const imageFile = (req.files && req.files[i]) ? req.files[i] : null;

                await connection.query(
                    `INSERT INTO quizzes (username, quiz_title, quiz_code, subject, section, question_type, timer, question, image, answer)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        username,
                        quizName,
                        quizCode,
                        quizSubject,
                        quizSection, // ✅ new
                        q.type || null,
                        q.timer || null,
                        q.question || null,
                        imageFile ? imageFile.buffer : null,
                        q.answer || null
                    ]
                );

            }

            res.json({ success: true, quizCode, message: "Quiz saved successfully" });
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error saving quiz:", err);
        res.status(500).json({ error: "Server error saving quiz" });
    }
});

// Create a new subject
app.post("/api/subjects", async (req, res) => {
    try {
        const { subject_name, description, instructor } = req.body;

        // Validate required fields
        const requiredValidation = validateRequiredFields(req.body, ['subject_name', 'description', 'instructor']);
        if (!requiredValidation.valid) {
            return res.status(400).json(createErrorResponse(requiredValidation.error));
        }

        // Validate subject name
        const subjectValidation = validateSubjectName(subject_name);
        if (!subjectValidation.valid) {
            return res.status(400).json(createErrorResponse(subjectValidation.error));
        }

        // Validate description
        if (description.trim().length < 10) {
            return res.status(400).json(createErrorResponse("Description must be at least 10 characters long"));
        }

        const connection = await pool.getConnection();
        try {
            // 🚨 NEW CHECK: Check if the instructor already has a subject with this exact name
            const [existingSubjects] = await connection.query(
                "SELECT * FROM subjects WHERE instructor = ? AND subject_name = ?",
                [sanitizeString(instructor), sanitizeString(subject_name)]
            );

            if (existingSubjects.length > 0) {
                return res.status(400).json(createErrorResponse(`You already have a subject named "${subject_name}". Please use a different name.`));
            }
            // 🚨 END NEW CHECK

            await connection.query(
                "INSERT INTO subjects (subject_name, description, instructor) VALUES (?, ?, ?)",
                [sanitizeString(subject_name), sanitizeString(description), sanitizeString(instructor)]
            );

            console.log(`✅ New subject created: ${subject_name} by ${instructor}`);
            res.json(createSuccessResponse(null, "Subject added successfully"));
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error creating subject:", err);
        res.status(500).json(createErrorResponse("Unable to create subject at this time. Please try again later."));
    }
});

// Delete subject
app.delete("/api/subjects/:id", async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query("DELETE FROM subjects WHERE subject_id = ?", [id]);
        res.json({ success: true, message: "Subject deleted successfully" });
    } catch (err) {
        console.error("❌ Error deleting subject:", err);
        res.status(500).json({ error: "Server error deleting subject" });
    }
});

// Get single subject by ID
app.get("/api/subject/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await pool.query("SELECT * FROM subjects WHERE subject_id = ?", [id]);
        if (rows.length === 0) return res.status(404).json({ error: "Subject not found" });
        res.json(rows[0]);
    } catch (err) {
        console.error("Error fetching subject:", err);
        res.status(500).json({ error: "Server error fetching subject" });
    }
});

// Get quizzes under a specific subject
//app.get("/api/quizzes/:subjectId", async (req, res) => {
// const { subjectId } = req.params;
//try {
//    const [rows] = await pool.query(
//     "SELECT quiz_id, quiz_title, description FROM quizzes WHERE subject_id = ? ORDER BY created_at DESC",
//     [subjectId]
//   );
//   res.json(rows);
// } catch (err) {
//      console.error("Error fetching quizzes:", err);
//       res.status(500).json({ error: "Server error fetching quizzes" });
//   }
//});

// ✅ Bagong working version
// 🔹 Kunin ang quizzes batay sa subject_id
app.get("/api/quizzes/:subject_id", async (req, res) => {
    try {
        const { subject_id } = req.params;
        const connection = await pool.getConnection();
        const [rows] = await connection.query(
            "SELECT * FROM quizzes WHERE subject = (SELECT subject_name FROM subjects WHERE subject_id = ?)",
            [subject_id]
        );
        connection.release();
        res.json(rows);
    } catch (err) {
        console.error("Error fetching quizzes:", err);
        res.status(500).json({ error: "Server error fetching quizzes" });
    }
});


// Get all quizzes for a specific instructor and subject
app.get("/api/instructor_quizzes", async (req, res) => {
    const { instructor, subject } = req.query;

    if (!instructor || !subject) {
        return res.status(400).json({ error: "Missing instructor or subject parameter" });
    }

    try {
        const [rows] = await pool.query(
            `SELECT quiz_title, quiz_code, subject
             FROM quizzes
             WHERE username = ? AND subject = ?
             ORDER BY id DESC`,
            [instructor, subject]
        );

        res.json(rows);
    } catch (err) {
        console.error("❌ Error fetching instructor's subject quizzes:", err);
        res.status(500).json({ error: "Server error fetching instructor's quizzes" });
    }
});


// Utility: get local IP for log display
function getLocalIP() {
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
            if (net.family === "IPv4" && !net.internal) {
                return net.address;
            }
        }
    }
    return "0.0.0.0";
}

// SSL setup
const certPath = path.join(process.cwd(), "certs", "cert.pem");
const keyPath = path.join(process.cwd(), "certs", "cert.key");
const PORT = process.env.PORT || 5000;

// Start server
if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
    const server = https.createServer(
        {
            cert: fs.readFileSync(certPath),
            key: fs.readFileSync(keyPath),
        },
        app
    );

    server.listen(PORT, "0.0.0.0", () => {
        const localIp = getLocalIP();
        console.log("🔒 HTTPS server running on:");
        console.log(`👉 Local:   https://localhost:${PORT}`);
        console.log(`👉 Network: https://${localIp}:${PORT}`);
    });
} else {
    console.error("❌ SSL certificates not found (cert.pem + cert.key required in ./certs/)");
    process.exit(1);
}

// ======================================================
// 🎨 USER PREFERENCES ENDPOINT
// ======================================================
app.get("/api/user_preferences/:username", async (req, res) => {
    try {
        const { username } = req.params;
        const connection = await pool.getConnection();
        try {
            const [rows] = await connection.query(
                "SELECT theme, notifications FROM user_preferences WHERE username = ?",
                [username]
            );
            if (rows.length === 0) {
                return res.json({ theme: "light", notifications: true }); // Default values
            }
            res.json(rows[0]);
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error("❌ Error fetching user preferences:", err);
        res.status(500).json({ error: "Server error fetching preferences" });
    }
});

// 🎨 Get user preferences
app.get("/api/user_preferences/:username", async (req, res) => {
    try {
        const { username } = req.params;
        const connection = await pool.getConnection();
        const [rows] = await connection.query(
            "SELECT * FROM user_preferences WHERE username = ?",
            [username]
        );
        connection.release();

        if (rows.length === 0) {
            return res.json({
                theme: "light",
                notifications: true
            });
        }

        res.json(rows[0]);
    } catch (err) {
        console.error("Error fetching user preferences:", err);
        res.status(500).json({ error: "Server error fetching preferences" });
    }
});

// 🎨 USER PREFERENCES (Fix for "Cannot GET /api/user_preferences/:username")
app.get("/api/user_preferences/:username", async (req, res) => {
    try {
        const { username } = req.params;
        const connection = await pool.getConnection();

        const [rows] = await connection.query(
            "SELECT * FROM user_preferences WHERE username = ?",
            [username]
        );
        connection.release();

        if (rows.length === 0) {
            // 🆕 Optional: automatically create default preferences if not found
            const defaultPrefs = {
                username,
                quiz_reminders: true,
                result_notifications: true,
                new_course_alerts: true,
                profile_visibility: true,
                dark_mode: false,
                auto_save_progress: true
            };
            return res.json(defaultPrefs);
        }

        res.json(rows[0]);
    } catch (err) {
        console.error("❌ Error fetching user preferences:", err);
        res.status(500).json({ error: "Server error fetching preferences" });
    }
});

// ✅ Get students by section (for instructor search)
app.get("/api/students_by_section/:section", async (req, res) => {
    const { section } = req.params;
    const connection = await pool.getConnection();
    try {
        const [students] = await connection.query(
            "SELECT name, username, section FROM accounts WHERE actor = 'student' AND section = ? AND is_approved = 1",
            [section]
        );
        res.json(students);
    } finally {
        connection.release();
    }
});

// ✅ FIX: Get student quiz results
app.get("/api/get_results/:username", async (req, res) => {
    try {
        const { username } = req.params;
        const connection = await pool.getConnection();

        const [rows] = await connection.query(
            `SELECT quiz_title, subject, score, average, dateTake, timeTake
             FROM my_result
             WHERE username = ?
             ORDER BY dateTake DESC, timeTake DESC`,
            [username]
        );

        connection.release();
        res.json(rows);
    } catch (err) {
        console.error("❌ Error fetching student results:", err);
        res.status(500).json({ error: "Server error fetching student results" });
    }
});

// ✅ NEW: Get all students enrolled under an instructor
app.get("/api/instructor/students/:instructorEmail", async (req, res) => {
    const { instructorEmail } = req.params;
    const connection = await pool.getConnection();

    try {
        const [rows] = await connection.query(
            `SELECT 
                s.subject_name,
                a.name AS student_name,
                a.username,
                a.section,
                e.enrolled_at AS date_enrolled
             FROM student_enrollments e
             JOIN subjects s ON e.subject_id = s.subject_id
             JOIN accounts a ON e.student_username = a.username
             WHERE e.instructor_username = ?
             ORDER BY e.enrolled_at DESC`,
            [instructorEmail]
        );

        res.json({
            success: true,
            students: rows
        });
    } catch (err) {
        console.error("❌ Error fetching instructor students:", err);
        res.status(500).json({
            success: false,
            error: "Server error fetching students"
        });
    } finally {
        connection.release();
    }
});


// ✅ Get all students of instructor (across all subjects)
app.get("/api/instructor/students/:instructorEmail", async (req, res) => {
    const { instructorEmail } = req.params;
    const connection = await pool.getConnection();


    try {
        const [rows] = await connection.query(
            `
                SELECT
                    s.subject_name,
                    a.name AS student_name,
                    a.username,
                    a.section,
                    e.enrolled_at AS date_enrolled
                FROM student_enrollments e
                         JOIN subjects s ON e.subject_id = s.subject_id
                         JOIN accounts a ON e.student_username = a.username
                WHERE s.instructor = ?
                ORDER BY e.enrolled_at DESC
            `,
            [instructorEmail]
        );

        res.json({ success: true, students: rows });
    } catch (err) {
        console.error("❌ Error fetching instructor students:", err);
        res.status(500).json({ success: false, error: "Server error fetching students" });
    } finally {
        connection.release();
    }
});

// ✅ Return all students across all subjects for a given instructor
app.get("/api/instructor/students/:instructorEmail", async (req, res) => {
    const { instructorEmail } = req.params;
    const connection = await pool.getConnection();

    try {
        const [rows] = await connection.query(
            `
      SELECT 
          s.subject_name,
          a.name AS student_name,
          a.username,
          a.section,
          e.enrolled_at AS date_enrolled
      FROM student_enrollments e
      JOIN subjects s ON e.subject_id = s.subject_id
      JOIN accounts a ON e.student_username = a.username
      WHERE s.instructor = ?
      ORDER BY e.enrolled_at DESC
      `,
            [instructorEmail]
        );

        res.json({ success: true, students: rows });
    } catch (err) {
        console.error("❌ Error fetching instructor students:", err);
        res.status(500).json({ success: false, error: "Server error fetching students" });
    } finally {
        connection.release();
    }
});
