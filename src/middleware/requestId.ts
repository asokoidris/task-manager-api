import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

/**
 * @description Middleware to generate or propagate a unique request ID for tracking purposes.
 * It checks for an existing `X-Request-ID` header; if not found, it generates a UUID v4.
 * This ID is attached to the response headers and stored in `res.locals` for downstream logging and error handling.
 * @param {Request} req - Express HTTP request object
 * @param {Response} res - Express HTTP response object
 * @param {NextFunction} next - Express middleware next function
 */
export const requestIdMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Check if request already contains an ID; if not, generate one
  const requestId = req.get('X-Request-ID') || uuidv4();

  // Attach request ID to response headers and res.locals
  res.locals.requestId = requestId;
  res.setHeader('X-Request-ID', requestId);

  next();
};
