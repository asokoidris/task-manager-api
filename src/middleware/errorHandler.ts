import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { ResponseHandler } from '../utils/responseHandler';



/**
 * @description - Extends the native Error object to support additional properties like statusCode and isOperational.
 */
export interface ApiError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}


/**
 * @description - Custom error class to create operational errors with a status code.
 */
export class AppError extends Error implements ApiError {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}


/**
 * @description - Global error handler middleware to catch and respond to application errors.
 * @param {ApiError} error - The error object
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} _next - Express next middleware function (unused)
 */
export const errorHandler = (
  error: ApiError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let { statusCode = 500, message } = error;

  // Map specific error messages to status codes
  if (error.message.includes('Invalid task ID format')) {
    statusCode = 400;
  } else if (error.message.includes('required') || error.message.includes('cannot be empty')) {
    statusCode = 400;
  } else if (error.message.includes('cannot exceed') || error.message.includes('must be between')) {
    statusCode = 400;
  } else if (error.message.includes('Invalid status')) {
    statusCode = 400;
  } else if (error.message.includes('Page must be greater than 0')) {
    statusCode = 400;
  }

  // Log error with context
  logger.error('Request error', {
    requestId: res.locals.requestId,
    method: req.method,
    path: req.path,
    statusCode,
    message,
    stack: error.stack,
    body: req.body,
    query: req.query,
    params: req.params
  });

  // Send error response
  const details = process.env.NODE_ENV === 'development' ? { stack: error.stack } : undefined;
  ResponseHandler.error(res, message, statusCode, undefined, details);
};



/**
 * @description - Handles all undefined routes and returns a 404 Not Found response.
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  logger.warn('Route not found', {
    requestId: res.locals.requestId,
    method: req.method,
    path: req.path,
    ip: req.ip
  });
  
  ResponseHandler.notFound(res, `Route ${req.method} ${req.path} not found`);
};


/**
 * @description - Utility wrapper to catch async errors in route handlers and forward them to the error handler.
 * @param {Function} fn - The async route handler function
 * @returns {Function} - A function that executes the route handler and catches errors
 */
export const asyncHandler = (fn: Function) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};