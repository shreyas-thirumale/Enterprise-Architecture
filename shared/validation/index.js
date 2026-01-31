/**
 * Shared Validation Library
 * 
 * This library provides common validation functions used across multiple applications.
 * Used by: client, server, and any future microservices
 */

/**
 * Email validation with comprehensive regex
 */
function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    return { valid: false, error: 'Email is required and must be a string' };
  }

  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }

  if (email.length > 254) {
    return { valid: false, error: 'Email too long (max 254 characters)' };
  }

  return { valid: true };
}

/**
 * Password strength validation
 */
function validatePassword(password) {
  if (!password || typeof password !== 'string') {
    return { valid: false, error: 'Password is required and must be a string' };
  }

  const minLength = 8;
  const maxLength = 128;
  
  if (password.length < minLength) {
    return { valid: false, error: `Password must be at least ${minLength} characters long` };
  }

  if (password.length > maxLength) {
    return { valid: false, error: `Password must be no more than ${maxLength} characters long` };
  }

  // Check for at least one uppercase, lowercase, number, and special character
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  const requirements = [];
  if (!hasUppercase) requirements.push('uppercase letter');
  if (!hasLowercase) requirements.push('lowercase letter');
  if (!hasNumber) requirements.push('number');
  if (!hasSpecialChar) requirements.push('special character');

  if (requirements.length > 0) {
    return { 
      valid: false, 
      error: `Password must contain at least one: ${requirements.join(', ')}` 
    };
  }

  return { valid: true };
}

/**
 * Phone number validation (international format)
 */
function validatePhone(phone) {
  if (!phone || typeof phone !== 'string') {
    return { valid: false, error: 'Phone number is required and must be a string' };
  }

  // Remove all non-digit characters except +
  const cleaned = phone.replace(/[^\d+]/g, '');
  
  // International format: +[country code][number]
  const phoneRegex = /^\+[1-9]\d{1,14}$/;
  
  if (!phoneRegex.test(cleaned)) {
    return { 
      valid: false, 
      error: 'Phone number must be in international format (+1234567890)' 
    };
  }

  return { valid: true, normalized: cleaned };
}

/**
 * URL validation
 */
function validateUrl(url) {
  if (!url || typeof url !== 'string') {
    return { valid: false, error: 'URL is required and must be a string' };
  }

  try {
    const urlObj = new URL(url);
    
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return { valid: false, error: 'URL must use http or https protocol' };
    }

    return { valid: true, normalized: urlObj.toString() };
  } catch (error) {
    return { valid: false, error: 'Invalid URL format' };
  }
}

/**
 * Generic required field validation
 */
function validateRequired(value, fieldName = 'Field') {
  if (value === null || value === undefined || value === '') {
    return { valid: false, error: `${fieldName} is required` };
  }

  if (typeof value === 'string' && value.trim() === '') {
    return { valid: false, error: `${fieldName} cannot be empty` };
  }

  return { valid: true };
}

/**
 * String length validation
 */
function validateLength(value, min = 0, max = Infinity, fieldName = 'Field') {
  if (typeof value !== 'string') {
    return { valid: false, error: `${fieldName} must be a string` };
  }

  if (value.length < min) {
    return { valid: false, error: `${fieldName} must be at least ${min} characters long` };
  }

  if (value.length > max) {
    return { valid: false, error: `${fieldName} must be no more than ${max} characters long` };
  }

  return { valid: true };
}

/**
 * Validate multiple fields at once
 */
function validateFields(data, rules) {
  const errors = {};
  let isValid = true;

  for (const [field, fieldRules] of Object.entries(rules)) {
    const value = data[field];
    
    for (const rule of fieldRules) {
      const result = rule(value);
      if (!result.valid) {
        errors[field] = result.error;
        isValid = false;
        break; // Stop at first error for this field
      }
    }
  }

  return { valid: isValid, errors };
}

/**
 * Sanitize string input (prevent XSS)
 */
function sanitizeString(input) {
  if (typeof input !== 'string') {
    return input;
  }

  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

module.exports = {
  validateEmail,
  validatePassword,
  validatePhone,
  validateUrl,
  validateRequired,
  validateLength,
  validateFields,
  sanitizeString
};