import { Request, Response, NextFunction } from 'express';
import { requestIdMiddleware } from '../../src/middleware/requestId';

const mockRequest = (headers: any = {}): Partial<Request> => ({
  headers,
  get: jest.fn().mockImplementation((header: string) => headers[header.toLowerCase()])
});

const mockResponse = (): Partial<Response> => ({
  locals: {},
  setHeader: jest.fn()
});

const mockNext = (): NextFunction => jest.fn();

describe('Request ID Middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should generate a new request ID if none provided', () => {
    const req = mockRequest({});
    const res = mockResponse();
    const next = mockNext();

    requestIdMiddleware(req as Request, res as Response, next);

    expect(res.locals!.requestId).toBeDefined();
    expect(typeof res.locals!.requestId).toBe('string');
    expect(res.locals!.requestId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    expect(res.setHeader).toHaveBeenCalledWith('X-Request-ID', res.locals!.requestId);
    expect(next).toHaveBeenCalled();
  });

  it('should use existing request ID from header', () => {
    const existingRequestId = '123e4567-e89b-12d3-a456-426614174000';
    const req = mockRequest({ 'x-request-id': existingRequestId });
    const res = mockResponse();
    const next = mockNext();

    requestIdMiddleware(req as Request, res as Response, next);

    expect(res.locals!.requestId).toBe(existingRequestId);
    expect(res.setHeader).toHaveBeenCalledWith('X-Request-ID', existingRequestId);
    expect(next).toHaveBeenCalled();
  });

  it('should generate different IDs for multiple requests', () => {
    const req1 = mockRequest({});
    const res1 = mockResponse();
    const next1 = mockNext();

    const req2 = mockRequest({});
    const res2 = mockResponse();
    const next2 = mockNext();

    requestIdMiddleware(req1 as Request, res1 as Response, next1);
    requestIdMiddleware(req2 as Request, res2 as Response, next2);

    expect(res1.locals!.requestId).toBeDefined();
    expect(res2.locals!.requestId).toBeDefined();
    expect(res1.locals!.requestId).not.toBe(res2.locals!.requestId);
    expect(next1).toHaveBeenCalled();
    expect(next2).toHaveBeenCalled();
  });

  it('should handle case-insensitive header lookup', () => {
    const existingRequestId = '123e4567-e89b-12d3-a456-426614174000';
    const req = mockRequest({ 'X-REQUEST-ID': existingRequestId });
    (req.get as jest.Mock).mockImplementation((header: string) => {
      return header.toLowerCase() === 'x-request-id' ? existingRequestId : undefined;
    });
    const res = mockResponse();
    const next = mockNext();

    requestIdMiddleware(req as Request, res as Response, next);

    expect(res.locals!.requestId).toBe(existingRequestId);
    expect(res.setHeader).toHaveBeenCalledWith('X-Request-ID', existingRequestId);
    expect(next).toHaveBeenCalled();
  });
});