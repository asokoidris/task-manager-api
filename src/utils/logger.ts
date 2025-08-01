import winston from 'winston';

// Set log level and environment mode
const logLevel = process.env.LOG_LEVEL || 'info';
const nodeEnv = process.env.NODE_ENV || 'development';

/**
 * @description Format used for structured JSON logs with timestamps and error stack traces.
 * Suitable for production file or console output.
 */
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

/**
 * @description Format used for human-readable colored logs in development.
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, requestId, ...meta }) => {
    const metaStr = Object.keys(meta).length ? JSON.stringify(meta, null, 2) : '';
    const reqId = requestId ? `[${requestId}]` : '';
    return `${timestamp} ${level} ${reqId} ${message} ${metaStr}`;
  })
);

/**
 * @description Define initial transports. Console is always used.
 * In production, file transports for error and combined logs are added.
 */
const transports: winston.transport[] = [
  new winston.transports.Console({
    format: nodeEnv === 'production' ? logFormat : consoleFormat
  })
];

// If production, log to files in addition to console
if (nodeEnv === 'production') {
  transports.push(
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: logFormat
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
      format: logFormat
    })
  );
}

/**
 * @description Main application logger instance.
 * Used throughout the app for structured logging.
 */
export const logger = winston.createLogger({
  level: logLevel,
  format: logFormat,
  transports,
  exitOnError: false // Prevent app from crashing on handled exceptions
});

/**
 * @description Lightweight HTTP-specific logger for request/response cycles.
 * Typically used with middleware like `morgan`.
 */
export const httpLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: nodeEnv === 'production' ? logFormat : consoleFormat
    })
  ]
});
