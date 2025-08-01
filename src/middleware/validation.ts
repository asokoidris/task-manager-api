import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';

/**
 * @description Middleware to ensure incoming requests use `application/json` content type
 * and contain a non-empty body. Only applies to POST and PUT methods.
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next middleware function
 */
export const validateJsonContent = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (req.method === 'POST' || req.method === 'PUT') {
    if (!req.is('application/json')) {
      throw new AppError('Content-Type must be application/json', 400);
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      throw new AppError('Request body cannot be empty', 400);
    }
  }

  next();
};



/**
 * @description Middleware to enforce a request body size limit (default: 1MB).
 * Protects the API from large payloads that could affect performance or be malicious.
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next middleware function
 */
export const validateRequestSize = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const contentLength = req.get('content-length');

  if (contentLength && parseInt(contentLength) > 1048576) {
    throw new AppError('Request body too large', 413);
  }

  next();
};
