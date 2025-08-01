import rateLimit from 'express-rate-limit';
import { ResponseHandler } from '../utils/responseHandler';

/**
 * @description Creates a customizable rate limiter using express-rate-limit to protect endpoints against abuse and DDoS attacks.
 * @param {number} windowMs - Time frame for which requests are checked/remembered (in milliseconds). Default is 15 minutes.
 * @param {number} max - Maximum number of allowed requests within the window. Default is 100 requests.
 * @returns {rateLimit.RateLimitRequestHandler} - Returns an Express-compatible rate limiter middleware.
 */
export const createRateLimiter = (
  windowMs: number = 15 * 60 * 1000,
  max: number = 100
) => {
  return rateLimit({
    windowMs, // Time window in milliseconds
    max, // Max requests per windowMs
    message: 'Too many requests from this IP, please try again later',
    standardHeaders: true, // Adds RateLimit headers to responses
    legacyHeaders: false, // Disables deprecated headers

    handler: (req, res) => {
      ResponseHandler.tooManyRequests(res, 'Too many requests, please try again later');
    },
    skip: (req) => {
      return req.path === '/health';
    }
  });
};



/**
 * @description A general-purpose rate limiter allowing 100 requests per 15 minutes.
 */
export const generalLimiter = createRateLimiter(15 * 60 * 1000, 100);



/**
 * @description A stricter rate limiter allowing only 10 requests per minute — useful for sensitive endpoints (e.g., auth).
 */
export const strictLimiter = createRateLimiter(60 * 1000, 10);
