/**
 * Data Masking Middleware for Non-Production Environments
 * 
 * This middleware automatically masks PII and sensitive data in non-production
 * environments to prevent exposure of real user data during development and testing.
 */

const crypto = require('crypto');

// Environment check
const isProduction = process.env.NODE_ENV === 'production';
const environment = process.env.NODE_ENV || 'development';

/**
 * Mask email addresses
 * Example: john.doe@example.com -> j***@e***.com
 */
function maskEmail(email) {
  if (!email || typeof email !== 'string') return email;
  
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  
  const maskedLocal = local.charAt(0) + '*'.repeat(Math.max(local.length - 1, 3));
  const [domainName, tld] = domain.split('.');
  const maskedDomain = domainName.charAt(0) + '*'.repeat(Math.max(domainName.length - 1, 3));
  
  return `${maskedLocal}@${maskedDomain}.${tld}`;
}

/**
 * Mask phone numbers
 * Example: +1-555-123-4567 -> +1-***-***-4567
 */
function maskPhone(phone) {
  if (!phone || typeof phone !== 'string') return phone;
  
  return phone.replace(/(\+\d{1,3}-)?\d{3}-\d{3}-(\d{4})/, '$1***-***-$2');
}

/**
 * Mask names (keep first letter and last letter)
 * Example: John Doe -> J**n D*e
 */
function maskName(name) {
  if (!name || typeof name !== 'string' || name.length < 2) return name;
  
  return name.split(' ').map(part => {
    if (part.length <= 2) return part;
    return part.charAt(0) + '*'.repeat(part.length - 2) + part.charAt(part.length - 1);
  }).join(' ');
}

/**
 * Mask credit card numbers
 * Example: 4111-1111-1111-1111 -> ****-****-****-1111
 */
function maskCreditCard(cc) {
  if (!cc || typeof cc !== 'string') return cc;
  
  return cc.replace(/\d{4}-\d{4}-\d{4}-(\d{4})/, '****-****-****-$1');
}

/**
 * Generate synthetic data for testing
 */
const syntheticData = {
  emails: [
    'test.user1@example.com',
    'dev.tester@sample.org',
    'qa.engineer@testing.net',
    'demo.account@placeholder.com'
  ],
  names: [
    'Test User',
    'Demo Account',
    'Sample Person',
    'QA Tester',
    'Dev Engineer'
  ],
  phones: [
    '+1-555-TEST-001',
    '+1-555-DEMO-002',
    '+1-555-FAKE-003'
  ]
};

/**
 * Replace real data with synthetic data
 */
function generateSyntheticData(type, originalValue) {
  const hash = crypto.createHash('md5').update(originalValue || '').digest('hex');
  const index = parseInt(hash.substring(0, 2), 16) % syntheticData[type].length;
  return syntheticData[type][index];
}

/**
 * Recursively mask sensitive fields in objects
 */
function maskSensitiveFields(obj, options = {}) {
  if (!obj || typeof obj !== 'object') return obj;
  
  const sensitiveFields = options.sensitiveFields || [
    'email', 'phone', 'firstName', 'lastName', 'fullName', 'name',
    'creditCard', 'ssn', 'address', 'zipCode', 'postalCode'
  ];
  
  const masked = Array.isArray(obj) ? [] : {};
  
  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    
    if (sensitiveFields.some(field => lowerKey.includes(field.toLowerCase()))) {
      if (options.useSynthetic) {
        // Use synthetic data for testing
        if (lowerKey.includes('email')) {
          masked[key] = generateSyntheticData('emails', value);
        } else if (lowerKey.includes('name')) {
          masked[key] = generateSyntheticData('names', value);
        } else if (lowerKey.includes('phone')) {
          masked[key] = generateSyntheticData('phones', value);
        } else {
          masked[key] = `[SYNTHETIC_${key.toUpperCase()}]`;
        }
      } else {
        // Mask the data
        if (lowerKey.includes('email')) {
          masked[key] = maskEmail(value);
        } else if (lowerKey.includes('phone')) {
          masked[key] = maskPhone(value);
        } else if (lowerKey.includes('name')) {
          masked[key] = maskName(value);
        } else if (lowerKey.includes('credit')) {
          masked[key] = maskCreditCard(value);
        } else {
          masked[key] = typeof value === 'string' ? '[MASKED]' : value;
        }
      }
    } else if (typeof value === 'object' && value !== null) {
      // Recursively mask nested objects
      masked[key] = maskSensitiveFields(value, options);
    } else {
      masked[key] = value;
    }
  }
  
  return masked;
}

/**
 * Express middleware for automatic data masking
 */
function dataMaskingMiddleware(options = {}) {
  return (req, res, next) => {
    // Only apply masking in non-production environments
    if (isProduction) {
      return next();
    }
    
    console.log(`[DataMasking] Environment: ${environment} - Masking enabled`);
    
    // Mask request body if present
    if (req.body && typeof req.body === 'object') {
      req.body = maskSensitiveFields(req.body, {
        ...options,
        useSynthetic: environment === 'test' // Use synthetic data in test env
      });
    }
    
    // Intercept response to mask outgoing data
    const originalJson = res.json;
    res.json = function(data) {
      if (data && typeof data === 'object') {
        const maskedData = maskSensitiveFields(data, {
          ...options,
          useSynthetic: environment === 'test'
        });
        return originalJson.call(this, maskedData);
      }
      return originalJson.call(this, data);
    };
    
    next();
  };
}

/**
 * Database query result masking
 */
function maskDatabaseResults(results, options = {}) {
  if (!results) return results;
  
  if (Array.isArray(results)) {
    return results.map(row => maskSensitiveFields(row, options));
  }
  
  return maskSensitiveFields(results, options);
}

module.exports = {
  dataMaskingMiddleware,
  maskSensitiveFields,
  maskDatabaseResults,
  maskEmail,
  maskPhone,
  maskName,
  maskCreditCard,
  generateSyntheticData,
  isProduction,
  environment
};