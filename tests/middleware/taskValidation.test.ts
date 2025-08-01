import { Request, Response, NextFunction } from 'express';
import { 
  validateCreateTask, 
  validateUpdateTask, 
  validateTaskId, 
  validateQueryParams 
} from '../../src/middleware/taskValidation';
import { AppError } from '../../src/middleware/errorHandler';
import { TaskStatus } from '../../src/models/Task';

const mockRequest = (body: any = {}, params: any = {}, query: any = {}): Partial<Request> => ({
  body,
  params,
  query
});

const mockResponse = (): Partial<Response> => ({});

const mockNext = (): NextFunction => jest.fn();

describe('Task Validation Middleware', () => {
  describe('validateCreateTask', () => {
    it('should pass for valid task data', () => {
      const req = mockRequest({
        title: 'Valid Task',
        description: 'Valid description',
        status: TaskStatus.PENDING
      });
      const res = mockResponse();
      const next = mockNext();

      validateCreateTask(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should throw error for missing title', () => {
      const req = mockRequest({});
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateCreateTask(req as Request, res as Response, next))
        .toThrow(new AppError('Title is required', 400));
    });

    it('should throw error for empty title', () => {
      const req = mockRequest({ title: '' });
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateCreateTask(req as Request, res as Response, next))
        .toThrow(new AppError('Title cannot be empty', 400));
    });

    it('should throw error for title exceeding 255 characters', () => {
      const req = mockRequest({ title: 'a'.repeat(256) });
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateCreateTask(req as Request, res as Response, next))
        .toThrow(new AppError('Title cannot exceed 255 characters', 400));
    });

    it('should throw error for description exceeding 1000 characters', () => {
      const req = mockRequest({
        title: 'Valid Title',
        description: 'a'.repeat(1001)
      });
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateCreateTask(req as Request, res as Response, next))
        .toThrow(new AppError('Description cannot exceed 1000 characters', 400));
    });

    it('should throw error for invalid status', () => {
      const req = mockRequest({
        title: 'Valid Title',
        status: 'invalid-status'
      });
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateCreateTask(req as Request, res as Response, next))
        .toThrow(new AppError('Invalid status. Must be one of: pending, in-progress, completed', 400));
    });
  });

  describe('validateUpdateTask', () => {
    it('should pass for valid update data', () => {
      const req = mockRequest({
        title: 'Updated Task',
        status: TaskStatus.IN_PROGRESS
      });
      const res = mockResponse();
      const next = mockNext();

      validateUpdateTask(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should throw error for empty request body', () => {
      const req = mockRequest({});
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateUpdateTask(req as Request, res as Response, next))
        .toThrow(new AppError('At least one field (title, description, or status) must be provided for update', 400));
    });

    it('should throw error for empty title', () => {
      const req = mockRequest({ title: '' });
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateUpdateTask(req as Request, res as Response, next))
        .toThrow(new AppError('Title cannot be empty', 400));
    });

    it('should throw error for invalid status', () => {
      const req = mockRequest({ status: 'invalid-status' });
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateUpdateTask(req as Request, res as Response, next))
        .toThrow(new AppError('Invalid status. Must be one of: pending, in-progress, completed', 400));
    });
  });

  describe('validateTaskId', () => {
    it('should pass for valid UUID', () => {
      const req = mockRequest({}, { id: '550e8400-e29b-41d4-a716-446655440000' });
      const res = mockResponse();
      const next = mockNext();

      validateTaskId(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should throw error for invalid UUID format', () => {
      const req = mockRequest({}, { id: 'invalid-uuid' });
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateTaskId(req as Request, res as Response, next))
        .toThrow(new AppError('Invalid task ID format', 400));
    });

    it('should throw error for missing ID', () => {
      const req = mockRequest({}, {});
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateTaskId(req as Request, res as Response, next))
        .toThrow(new AppError('Task ID is required', 400));
    });
  });

  describe('validateQueryParams', () => {
    it('should pass for valid query parameters', () => {
      const req = mockRequest({}, {}, { 
        page: '1', 
        limit: '10', 
        status: TaskStatus.PENDING 
      });
      const res = mockResponse();
      const next = mockNext();

      validateQueryParams(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should throw error for invalid page parameter', () => {
      const req = mockRequest({}, {}, { page: '0' });
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateQueryParams(req as Request, res as Response, next))
        .toThrow(new AppError('Page must be greater than 0', 400));
    });

    it('should throw error for invalid limit parameter', () => {
      const req = mockRequest({}, {}, { limit: '101' });
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateQueryParams(req as Request, res as Response, next))
        .toThrow(new AppError('Limit cannot exceed 100', 400));
    });

    it('should throw error for invalid status filter', () => {
      const req = mockRequest({}, {}, { status: 'invalid-status' });
      const res = mockResponse();
      const next = mockNext();

      expect(() => validateQueryParams(req as Request, res as Response, next))
        .toThrow(new AppError('Invalid status filter. Must be one of: pending, in-progress, completed', 400));
    });

    it('should pass for empty query parameters', () => {
      const req = mockRequest({}, {}, {});
      const res = mockResponse();
      const next = mockNext();

      validateQueryParams(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });
  });
});