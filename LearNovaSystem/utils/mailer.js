const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASSWORD
    },
    tls: {
        rejectUnauthorized: false
    }
});

async function sendEmail(studentName, to, date, time) {
    const mailOptions = {
        from: process.env.EMAIL_ADDRESS,
        to,
        subject: `[Attendance] ${studentName} recognized`,
        text: `Hello,\n\n${studentName} was recognized.\nDate: ${date}\nTime: ${time}\n\nRegards,\nFace Recognition System`
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`📧 Email sent to ${to}`);
    } catch (err) {
        console.error(`❌ Failed to send email:`, err);
    }
}

// Send verification code email for admin signup or login
async function sendVerificationCode(username, to, verificationCode, isLogin = false) {
    const subject = isLogin 
        ? 'First-Time Login Verification - Face Recognition System'
        : 'Admin Account Verification Code - Face Recognition System';
    
    const title = isLogin 
        ? 'First-Time Login Verification'
        : 'Admin Account Verification';
        
    const message = isLogin
        ? 'This is your first time logging into the admin panel. For security purposes, please verify your identity with the code below:'
        : 'Thank you for creating an admin account. To complete your registration, please use the verification code below:';
        
    const mailOptions = {
        from: process.env.GMAIL_ADDRESS || process.env.EMAIL_ADDRESS,
        to,
        subject: subject,
        html: `
            <div style="max-width: 600px; margin: 0 auto; font-family: 'Poppins', Arial, sans-serif; background: #f5f6fa; padding: 20px; border-radius: 12px;">
                <div style="background: #2f3640; color: white; padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
                    <h1 style="margin: 0; font-size: 24px; font-weight: 600;">${title}</h1>
                    <p style="margin: 10px 0 0; opacity: 0.9;">Face Recognition System</p>
                </div>
                
                <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px;">
                    <h2 style="color: #2f3640; font-size: 20px; margin-bottom: 20px;">Hello ${username},</h2>
                    
                    <p style="color: #4b5563; line-height: 1.6; margin-bottom: 25px;">${message}</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <div style="display: inline-block; background: #f8f9fa; border: 2px solid #e5e7eb; border-radius: 12px; padding: 20px 30px; font-size: 32px; font-weight: bold; color: #2f3640; letter-spacing: 8px; font-family: 'Courier New', monospace;">
                            ${verificationCode}
                        </div>
                    </div>
                    
                    <p style="color: #6b7280; font-size: 14px; text-align: center; margin-top: 25px;">This code will expire in 10 minutes for security purposes.</p>
                    
                    <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center;">
                        <p style="color: #9ca3af; font-size: 12px; margin: 0;">If you didn't request this verification, please ignore this email.</p>
                        <p style="color: #9ca3af; font-size: 12px; margin: 5px 0 0;">© Face Recognition System - Admin Panel</p>
                    </div>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`📧 Verification code sent to ${to}`);
        return { success: true };
    } catch (err) {
        console.error(`❌ Failed to send verification email:`, err);
        return { success: false, error: err.message };
    }
}

// Send temporary password email for admin signup
async function sendTempPassword(username, to, tempPassword) {
    const subject = 'Your Temporary Admin Password - Face Recognition System';
    const title = 'Temporary Admin Password';
    const message = 'Your admin account has been created successfully. Below is your temporary password. You will be required to change this password when you first log in:';
    
    const mailOptions = {
        from: process.env.GMAIL_ADDRESS || process.env.EMAIL_ADDRESS,
        to,
        subject: subject,
        html: `
            <div style="max-width: 600px; margin: 0 auto; font-family: 'Poppins', Arial, sans-serif; background: #f5f6fa; padding: 20px; border-radius: 12px;">
                <div style="background: #2f3640; color: white; padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
                    <h1 style="margin: 0; font-size: 24px; font-weight: 600;">${title}</h1>
                    <p style="margin: 10px 0 0; opacity: 0.9;">Face Recognition System</p>
                </div>
                
                <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px;">
                    <h2 style="color: #2f3640; font-size: 20px; margin-bottom: 20px;">Hello ${username},</h2>
                    
                    <p style="color: #4b5563; line-height: 1.6; margin-bottom: 25px;">${message}</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <p style="color: #2f3640; font-size: 14px; font-weight: 500; margin-bottom: 10px;">Your temporary password:</p>
                        <div style="display: inline-block; background: #f8f9fa; border: 2px solid #e5e7eb; border-radius: 12px; padding: 20px 30px; font-size: 18px; font-weight: bold; color: #2f3640; font-family: 'Courier New', monospace;">
                            ${tempPassword}
                        </div>
                    </div>
                    
                    <div style="background: #fef3cd; border: 1px solid #fde68a; border-radius: 8px; padding: 15px; margin: 25px 0;">
                        <p style="color: #92400e; font-size: 14px; margin: 0; font-weight: 500;">⚠️ Important Security Notice:</p>
                        <p style="color: #92400e; font-size: 13px; margin: 5px 0 0; line-height: 1.4;">This is a temporary password. You will be required to change it to your own secure password when you first log in.</p>
                    </div>
                    
                    <div style="text-align: center; margin: 25px 0;">
                        <a href="${process.env.BASE_URL || 'http://localhost:5000'}/adminlogin" style="display: inline-block; background: #14B8A6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 500;">Go to Admin Login</a>
                    </div>
                    
                    <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center;">
                        <p style="color: #9ca3af; font-size: 12px; margin: 0;">If you didn't request this account, please ignore this email.</p>
                        <p style="color: #9ca3af; font-size: 12px; margin: 5px 0 0;">© Face Recognition System - Admin Panel</p>
                    </div>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`📧 Temporary password sent to ${to}`);
        return { success: true };
    } catch (err) {
        console.error(`❌ Failed to send temporary password email:`, err);
        return { success: false, error: err.message };
    }
}

module.exports = {
    sendEmail,
    sendVerificationCode,
    sendTempPassword
};
