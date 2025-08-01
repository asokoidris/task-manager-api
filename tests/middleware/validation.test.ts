import { Request, Response, NextFunction } from 'express';
import { validateJsonContent, validateRequestSize } from '../../src/middleware/validation';
import { AppError } from '../../src/middleware/errorHandler';

const mockRequest = (method: string = 'POST', headers: any = {}, body: any = {}): Partial<Request> => ({
  method,
  headers,
  body,
  is: jest.fn().mockImplementation((type: string) => type === 'application/json'),
  get: jest.fn().mockImplementation((header: string) => headers[header])
});

const mockResponse = (): Partial<Response> => ({});

const mockNext = (): NextFunction => jest.fn();

describe('Validation Middleware', () => {
  describe('validateJsonContent', () => {
    it('should pass for GET requests', () => {
      const req = mockRequest('GET');
      const res = mockResponse();
      const next = mockNext();

      validateJsonContent(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should pass for POST requests with JSON content-type and body', () => {
      const req = mockRequest('POST', {}, { title: 'Test' });
      const res = mockResponse();
      const next = mockNext();

      validateJsonContent(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should pass for PUT requests with JSON content-type and body', () => {
      const req = mockRequest('PUT', {}, { title: 'Test' });
      const res = mockResponse();
      const next = mockNext();

      validateJsonContent(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should throw error for POST requests without JSON content-type', () => {
      const req = mockRequest('POST', {}, { title: 'Test' });
      (req.is as jest.Mock).mockReturnValue(false);
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateJsonContent(req as Request, res as Response, next))
        .toThrow(new AppError('Content-Type must be application/json', 400));
    });

    it('should throw error for POST requests with empty body', () => {
      const req = mockRequest('POST', {}, {});
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateJsonContent(req as Request, res as Response, next))
        .toThrow(new AppError('Request body cannot be empty', 400));
    });

    it('should throw error for POST requests with null body', () => {
      const req = mockRequest('POST', {}, null);
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateJsonContent(req as Request, res as Response, next))
        .toThrow(new AppError('Request body cannot be empty', 400));
    });

    it('should throw error for PUT requests without JSON content-type', () => {
      const req = mockRequest('PUT', {}, { title: 'Test' });
      (req.is as jest.Mock).mockReturnValue(false);
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateJsonContent(req as Request, res as Response, next))
        .toThrow(new AppError('Content-Type must be application/json', 400));
    });

    it('should throw error for PUT requests with empty body', () => {
      const req = mockRequest('PUT', {}, {});
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateJsonContent(req as Request, res as Response, next))
        .toThrow(new AppError('Request body cannot be empty', 400));
    });
  });

  describe('validateRequestSize', () => {
    it('should pass for requests without content-length header', () => {
      const req = mockRequest('POST', {});
      const res = mockResponse();
      const next = mockNext();

      validateRequestSize(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should pass for requests with content-length within limit', () => {
      const req = mockRequest('POST', { 'content-length': '1000' });
      const res = mockResponse();
      const next = mockNext();

      validateRequestSize(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should pass for requests at the size limit', () => {
      const req = mockRequest('POST', { 'content-length': '1048576' });
      const res = mockResponse();
      const next = mockNext();

      validateRequestSize(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should throw error for requests exceeding size limit', () => {
      const req = mockRequest('POST', { 'content-length': '1048577' });
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateRequestSize(req as Request, res as Response, next))
        .toThrow(new AppError('Request body too large', 413));
    });

    it('should throw error for requests significantly exceeding size limit', () => {
      const req = mockRequest('POST', { 'content-length': '10485760' }); // 10MB
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateRequestSize(req as Request, res as Response, next))
        .toThrow(new AppError('Request body too large', 413));
    });
  });
});