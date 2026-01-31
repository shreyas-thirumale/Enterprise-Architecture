/**
 * Shared Logging Library
 * 
 * This library provides structured logging functionality used across multiple applications.
 * Used by: client, server, and any future microservices
 */

const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
};

class Logger {
  constructor(options = {}) {
    this.serviceName = options.serviceName || 'unknown';
    this.environment = options.environment || process.env.NODE_ENV || 'development';
    this.logLevel = LOG_LEVELS[options.logLevel?.toUpperCase()] ?? LOG_LEVELS.INFO;
    this.enableConsole = options.enableConsole !== false;
    this.enableStructured = options.enableStructured !== false;
  }

  /**
   * Create a structured log entry
   */
  createLogEntry(level, message, meta = {}) {
    return {
      timestamp: new Date().toISOString(),
      level: level.toUpperCase(),
      service: this.serviceName,
      environment: this.environment,
      message,
      ...meta,
      // Add correlation ID if available (for request tracing)
      correlationId: meta.correlationId || this.getCorrelationId(),
      // Add user context if available
      userId: meta.userId || this.getUserId(),
      // Add request context if available
      requestId: meta.requestId || this.getRequestId()
    };
  }

  /**
   * Log error messages
   */
  error(message, meta = {}) {
    if (this.logLevel < LOG_LEVELS.ERROR) return;

    const logEntry = this.createLogEntry('error', message, {
      ...meta,
      stack: meta.error?.stack || new Error().stack
    });

    this.output(logEntry);
  }

  /**
   * Log warning messages
   */
  warn(message, meta = {}) {
    if (this.logLevel < LOG_LEVELS.WARN) return;

    const logEntry = this.createLogEntry('warn', message, meta);
    this.output(logEntry);
  }

  /**
   * Log info messages
   */
  info(message, meta = {}) {
    if (this.logLevel < LOG_LEVELS.INFO) return;

    const logEntry = this.createLogEntry('info', message, meta);
    this.output(logEntry);
  }

  /**
   * Log debug messages
   */
  debug(message, meta = {}) {
    if (this.logLevel < LOG_LEVELS.DEBUG) return;

    const logEntry = this.createLogEntry('debug', message, meta);
    this.output(logEntry);
  }

  /**
   * Log HTTP requests
   */
  request(req, res, meta = {}) {
    const logEntry = this.createLogEntry('info', 'HTTP Request', {
      method: req.method,
      url: req.url,
      userAgent: req.headers['user-agent'],
      ip: req.ip || req.connection.remoteAddress,
      statusCode: res.statusCode,
      responseTime: meta.responseTime,
      ...meta
    });

    this.output(logEntry);
  }

  /**
   * Log security events
   */
  security(event, meta = {}) {
    const logEntry = this.createLogEntry('warn', `Security Event: ${event}`, {
      eventType: 'security',
      securityEvent: event,
      ...meta
    });

    this.output(logEntry);
  }

  /**
   * Log performance metrics
   */
  performance(operation, duration, meta = {}) {
    const logEntry = this.createLogEntry('info', `Performance: ${operation}`, {
      eventType: 'performance',
      operation,
      duration,
      unit: 'ms',
      ...meta
    });

    this.output(logEntry);
  }

  /**
   * Output log entry to configured destinations
   */
  output(logEntry) {
    if (this.enableConsole) {
      if (this.enableStructured) {
        console.log(JSON.stringify(logEntry));
      } else {
        const { timestamp, level, service, message } = logEntry;
        console.log(`[${timestamp}] ${level} [${service}] ${message}`);
      }
    }

    // In production, you might send to external logging services:
    // - Elasticsearch
    // - CloudWatch
    // - Datadog
    // - Splunk
    // etc.
  }

  /**
   * Get correlation ID from context (implement based on your needs)
   */
  getCorrelationId() {
    // In Express.js, you might use cls-hooked or similar
    return null;
  }

  /**
   * Get user ID from context (implement based on your needs)
   */
  getUserId() {
    // Extract from request context, JWT token, etc.
    return null;
  }

  /**
   * Get request ID from context (implement based on your needs)
   */
  getRequestId() {
    // Generate or extract from headers
    return null;
  }

  /**
   * Create child logger with additional context
   */
  child(meta = {}) {
    const childLogger = new Logger({
      serviceName: this.serviceName,
      environment: this.environment,
      logLevel: Object.keys(LOG_LEVELS)[this.logLevel],
      enableConsole: this.enableConsole,
      enableStructured: this.enableStructured
    });

    // Override methods to include additional context
    const originalCreateLogEntry = childLogger.createLogEntry.bind(childLogger);
    childLogger.createLogEntry = (level, message, additionalMeta = {}) => {
      return originalCreateLogEntry(level, message, { ...meta, ...additionalMeta });
    };

    return childLogger;
  }
}

/**
 * Express.js middleware for request logging
 */
function requestLoggingMiddleware(logger) {
  return (req, res, next) => {
    const startTime = Date.now();
    
    // Log request start
    logger.info('Request started', {
      method: req.method,
      url: req.url,
      userAgent: req.headers['user-agent'],
      ip: req.ip || req.connection.remoteAddress
    });

    // Override res.end to log response
    const originalEnd = res.end;
    res.end = function(...args) {
      const responseTime = Date.now() - startTime;
      
      logger.request(req, res, { responseTime });
      
      originalEnd.apply(this, args);
    };

    next();
  };
}

/**
 * Create a logger instance
 */
function createLogger(options = {}) {
  return new Logger(options);
}

// Default logger instance
const defaultLogger = createLogger({
  serviceName: 'enterprise-architect',
  environment: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info'
});

module.exports = {
  Logger,
  createLogger,
  requestLoggingMiddleware,
  LOG_LEVELS,
  logger: defaultLogger
};