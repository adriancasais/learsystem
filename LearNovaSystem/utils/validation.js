/**
 * ============================================================
 * LearNova System - Input Validation & Sanitization Utilities
 * ============================================================
 * Provides comprehensive validation and sanitization functions
 * to prevent XSS, SQL injection, and other security issues
 * ============================================================
 */

/**
 * Sanitize string input to prevent XSS attacks
 * @param {string} input - The input string to sanitize
 * @returns {string} - Sanitized string
 */
function sanitizeString(input) {
    if (typeof input !== 'string') {
        return '';
    }
    
    return input
        .trim()
        .replace(/[<>]/g, '') // Remove < and > to prevent HTML injection
        .replace(/javascript:/gi, '') // Remove javascript: protocol
        .replace(/on\w+=/gi, '') // Remove inline event handlers
        .substring(0, 1000); // Limit length
}

/**
 * Sanitize HTML input - more aggressive cleaning
 * @param {string} input - The input string to sanitize
 * @returns {string} - Sanitized string
 */
function sanitizeHTML(input) {
    if (typeof input !== 'string') {
        return '';
    }
    
    return input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
}

/**
 * Validate username format
 * @param {string} username - Username to validate
 * @returns {{valid: boolean, error: string|null}}
 */
function validateUsername(username) {
    if (!username || typeof username !== 'string') {
        return { valid: false, error: 'Username is required' };
    }
    
    const trimmed = username.trim();
    
    if (trimmed.length < 3) {
        return { valid: false, error: 'Username must be at least 3 characters long' };
    }
    
    if (trimmed.length > 50) {
        return { valid: false, error: 'Username cannot exceed 50 characters' };
    }
    
    // Allow alphanumeric, underscore, and hyphen only
    if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
        return { valid: false, error: 'Username can only contain letters, numbers, underscores, and hyphens' };
    }
    
    return { valid: true, error: null };
}

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {{valid: boolean, error: string|null}}
 */
function validatePassword(password) {
    if (!password || typeof password !== 'string') {
        return { valid: false, error: 'Password is required' };
    }
    
    if (password.length < 6) {
        return { valid: false, error: 'Password must be at least 6 characters long' };
    }
    
    if (password.length > 100) {
        return { valid: false, error: 'Password is too long' };
    }
    
    return { valid: true, error: null };
}

/**
 * Validate name format
 * @param {string} name - Name to validate
 * @returns {{valid: boolean, error: string|null}}
 */
function validateName(name) {
    if (!name || typeof name !== 'string') {
        return { valid: false, error: 'Name is required' };
    }
    
    const trimmed = name.trim();
    
    if (trimmed.length < 2) {
        return { valid: false, error: 'Name must be at least 2 characters long' };
    }
    
    if (trimmed.length > 100) {
        return { valid: false, error: 'Name cannot exceed 100 characters' };
    }
    
    // Allow letters, spaces, hyphens, apostrophes
    if (!/^[a-zA-Z\s'-]+$/.test(trimmed)) {
        return { valid: false, error: 'Name can only contain letters, spaces, hyphens, and apostrophes' };
    }
    
    return { valid: true, error: null };
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {{valid: boolean, error: string|null}}
 */
function validateEmail(email) {
    if (!email || typeof email !== 'string') {
        return { valid: false, error: 'Email is required' };
    }
    
    const trimmed = email.trim().toLowerCase();
    
    // RFC 5322 compliant email regex (simplified)
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    
    if (!emailRegex.test(trimmed)) {
        return { valid: false, error: 'Invalid email format' };
    }
    
    if (trimmed.length > 254) {
        return { valid: false, error: 'Email is too long' };
    }
    
    return { valid: true, error: null };
}

/**
 * Validate section format
 * @param {string} section - Section to validate
 * @returns {{valid: boolean, error: string|null}}
 */
function validateSection(section) {
    if (!section || typeof section !== 'string') {
        return { valid: false, error: 'Section is required' };
    }
    
    const trimmed = section.trim();
    
    // Allow format like BSCS-1A, CS-101, etc.
    if (!/^[A-Z0-9-]+$/i.test(trimmed)) {
        return { valid: false, error: 'Invalid section format' };
    }
    
    if (trimmed.length > 20) {
        return { valid: false, error: 'Section name is too long' };
    }
    
    return { valid: true, error: null };
}

/**
 * Validate quiz code format
 * @param {string} code - Quiz code to validate
 * @returns {{valid: boolean, error: string|null}}
 */
function validateQuizCode(code) {
    if (!code || typeof code !== 'string') {
        return { valid: false, error: 'Quiz code is required' };
    }
    
    const trimmed = code.trim();
    
    if (trimmed.length < 4) {
        return { valid: false, error: 'Quiz code must be at least 4 characters long' };
    }
    
    if (trimmed.length > 50) {
        return { valid: false, error: 'Quiz code is too long' };
    }
    
    // Allow alphanumeric, underscores, hyphens
    if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
        return { valid: false, error: 'Quiz code can only contain letters, numbers, underscores, and hyphens' };
    }
    
    return { valid: true, error: null };
}

/**
 * Validate subject name
 * @param {string} subjectName - Subject name to validate
 * @returns {{valid: boolean, error: string|null}}
 */
function validateSubjectName(subjectName) {
    if (!subjectName || typeof subjectName !== 'string') {
        return { valid: false, error: 'Subject name is required' };
    }
    
    const trimmed = subjectName.trim();
    
    if (trimmed.length < 3) {
        return { valid: false, error: 'Subject name must be at least 3 characters long' };
    }
    
    if (trimmed.length > 255) {
        return { valid: false, error: 'Subject name is too long' };
    }
    
    return { valid: true, error: null };
}

/**
 * Validate numeric score
 * @param {*} score - Score value to validate
 * @param {number} max - Maximum allowed score
 * @returns {{valid: boolean, error: string|null}}
 */
function validateScore(score, max = 100) {
    const numScore = Number(score);
    
    if (isNaN(numScore)) {
        return { valid: false, error: 'Score must be a number' };
    }
    
    if (numScore < 0) {
        return { valid: false, error: 'Score cannot be negative' };
    }
    
    if (numScore > max) {
        return { valid: false, error: `Score cannot exceed ${max}` };
    }
    
    return { valid: true, error: null };
}

/**
 * Validate date format (YYYY-MM-DD)
 * @param {string} date - Date string to validate
 * @returns {{valid: boolean, error: string|null}}
 */
function validateDate(date) {
    if (!date || typeof date !== 'string') {
        return { valid: false, error: 'Date is required' };
    }
    
    // Check format YYYY-MM-DD
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return { valid: false, error: 'Invalid date format. Use YYYY-MM-DD' };
    }
    
    const dateObj = new Date(date);
    
    if (isNaN(dateObj.getTime())) {
        return { valid: false, error: 'Invalid date' };
    }
    
    return { valid: true, error: null };
}

/**
 * Validate time format (HH:MM:SS or HH:MM)
 * @param {string} time - Time string to validate
 * @returns {{valid: boolean, error: string|null}}
 */
function validateTime(time) {
    if (!time || typeof time !== 'string') {
        return { valid: false, error: 'Time is required' };
    }
    
    // Check format HH:MM or HH:MM:SS
    if (!/^\d{2}:\d{2}(:\d{2})?$/.test(time)) {
        return { valid: false, error: 'Invalid time format. Use HH:MM or HH:MM:SS' };
    }
    
    const parts = time.split(':');
    const hours = parseInt(parts[0]);
    const minutes = parseInt(parts[1]);
    
    if (hours < 0 || hours > 23) {
        return { valid: false, error: 'Invalid hours' };
    }
    
    if (minutes < 0 || minutes > 59) {
        return { valid: false, error: 'Invalid minutes' };
    }
    
    if (parts[2]) {
        const seconds = parseInt(parts[2]);
        if (seconds < 0 || seconds > 59) {
            return { valid: false, error: 'Invalid seconds' };
        }
    }
    
    return { valid: true, error: null };
}

/**
 * Validate request body for required fields
 * @param {object} body - Request body object
 * @param {string[]} requiredFields - Array of required field names
 * @returns {{valid: boolean, error: string|null}}
 */
function validateRequiredFields(body, requiredFields) {
    if (!body || typeof body !== 'object') {
        return { valid: false, error: 'Invalid request body' };
    }
    
    for (const field of requiredFields) {
        if (!body[field] || (typeof body[field] === 'string' && !body[field].trim())) {
            return { valid: false, error: `${field} is required` };
        }
    }
    
    return { valid: true, error: null };
}

/**
 * Sanitize and validate file upload
 * @param {object} file - Multer file object
 * @param {number} maxSize - Maximum file size in bytes
 * @param {string[]} allowedTypes - Array of allowed MIME types
 * @returns {{valid: boolean, error: string|null}}
 */
function validateFileUpload(file, maxSize = 10485760, allowedTypes = ['image/jpeg', 'image/png', 'image/gif']) {
    if (!file) {
        return { valid: false, error: 'No file provided' };
    }
    
    if (file.size > maxSize) {
        const maxSizeMB = (maxSize / 1048576).toFixed(1);
        return { valid: false, error: `File size exceeds ${maxSizeMB}MB limit` };
    }
    
    if (!allowedTypes.includes(file.mimetype)) {
        return { valid: false, error: `File type ${file.mimetype} not allowed` };
    }
    
    return { valid: true, error: null };
}

/**
 * Create a safe error response
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code
 * @returns {object} - Error response object
 */
function createErrorResponse(message, statusCode = 400) {
    return {
        success: false,
        error: sanitizeString(message),
        statusCode
    };
}

/**
 * Create a success response
 * @param {object} data - Response data
 * @param {string} message - Success message
 * @returns {object} - Success response object
 */
function createSuccessResponse(data, message = 'Success') {
    return {
        success: true,
        message: sanitizeString(message),
        data
    };
}

module.exports = {
    sanitizeString,
    sanitizeHTML,
    validateUsername,
    validatePassword,
    validateName,
    validateEmail,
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
};
