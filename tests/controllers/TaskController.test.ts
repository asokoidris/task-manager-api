import { Request, Response, NextFunction } from 'express';
import { TaskController } from '../../src/controllers/TaskController';
import { TaskService } from '../../src/services/TaskService';
import { TaskRepository } from '../../src/repositories/TaskRepository';
import { TaskStatus, CreateTaskRequest, UpdateTaskRequest } from '../../src/models/Task';

const mockResponse = (): Partial<Response> => {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.locals = { requestId: 'test-request-id' };
  return res;
};

const mockRequest = (body: any = {}, params: any = {}, query: any = {}): Partial<Request> => ({
  body,
  params,
  query
});

const mockNext = (): NextFunction => jest.fn();

describe('TaskController', () => {
  let taskController: TaskController;
  let taskService: TaskService;
  let taskRepository: TaskRepository;

  beforeEach(() => {
    taskRepository = new TaskRepository();
    taskService = new TaskService(taskRepository);
    taskController = new TaskController(taskService);
  });

  describe('createTask', () => {
    it('should create a task successfully', () => {
      const taskData: CreateTaskRequest = {
        title: 'Test Task',
        description: 'Test description',
        status: TaskStatus.PENDING
      };

      const req = mockRequest(taskData);
      const res = mockResponse();
      const next = mockNext();

      taskController.createTask(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: 'Task created successfully',
        data: expect.objectContaining({
          title: taskData.title,
          description: taskData.description,
          status: taskData.status,
          id: expect.any(String),
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date)
        }),
        meta: expect.objectContaining({
          timestamp: expect.any(String),
          requestId: 'test-request-id'
        })
      }));
    });
  });

  describe('getTaskById', () => {
    it('should return a task when it exists', () => {
      const createdTask = taskService.createTask({ title: 'Test Task' });

      const req = mockRequest({}, { id: createdTask.id });
      const res = mockResponse();
      const next = mockNext();

      taskController.getTaskById(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          id: createdTask.id,
          title: 'Test Task'
        }),
        meta: expect.objectContaining({
          timestamp: expect.any(String),
          requestId: 'test-request-id'
        })
      }));
    });

    it('should return 404 when task does not exist', () => {
      const req = mockRequest({}, { id: '550e8400-e29b-41d4-a716-446655440000' });
      const res = mockResponse();
      const next = mockNext();

      taskController.getTaskById(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          message: 'Task not found'
        })
      }));
    });
  });

  describe('getAllTasks', () => {
    beforeEach(() => {
      taskService.createTask({ title: 'Task 1', status: TaskStatus.PENDING });
      taskService.createTask({ title: 'Task 2', status: TaskStatus.IN_PROGRESS });
      taskService.createTask({ title: 'Task 3', status: TaskStatus.COMPLETED });
    });

    it('should return all tasks with default pagination', () => {
      const req = mockRequest({}, {}, {});
      const res = mockResponse();
      const next = mockNext();

      taskController.getAllTasks(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: 'Tasks retrieved successfully',
        data: expect.any(Array),
        pagination: {
          page: 1,
          limit: 10,
          total: 3,
          totalPages: 1
        },
        meta: expect.objectContaining({
          timestamp: expect.any(String),
          requestId: 'test-request-id'
        })
      }));
    });

    it('should filter tasks by status', () => {
      const req = mockRequest({}, {}, { status: TaskStatus.PENDING });
      const res = mockResponse();
      const next = mockNext();

      taskController.getAllTasks(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(200);
      const call = (res.json as jest.Mock).mock.calls[0][0];
      expect(call.data.every((task: any) => task.status === TaskStatus.PENDING)).toBe(true);
      expect(call.pagination.total).toBe(1);
    });

    it('should handle pagination parameters', () => {
      const req = mockRequest({}, {}, { page: '2', limit: '2' });
      const res = mockResponse();
      const next = mockNext();

      taskController.getAllTasks(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(200);
      const call = (res.json as jest.Mock).mock.calls[0][0];
      expect(call.pagination.page).toBe(2);
      expect(call.pagination.limit).toBe(2);
      expect(call.pagination.total).toBe(3);
      expect(call.pagination.totalPages).toBe(2);
    });
  });

  describe('updateTask', () => {
    let existingTask: any;

    beforeEach(() => {
      existingTask = taskService.createTask({ 
        title: 'Original Task', 
        description: 'Original description' 
      });
    });

    it('should update a task successfully', () => {
      const updateData: UpdateTaskRequest = {
        title: 'Updated Task',
        status: TaskStatus.IN_PROGRESS
      };

      const req = mockRequest(updateData, { id: existingTask.id });
      const res = mockResponse();
      const next = mockNext();

      taskController.updateTask(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: 'Task updated successfully',
        data: expect.objectContaining({
          id: existingTask.id,
          title: 'Updated Task',
          status: TaskStatus.IN_PROGRESS
        }),
        meta: expect.objectContaining({
          timestamp: expect.any(String),
          requestId: 'test-request-id'
        })
      }));
    });

    it('should return 404 when task does not exist', () => {
      const updateData: UpdateTaskRequest = { title: 'Updated Task' };

      const req = mockRequest(updateData, { id: '550e8400-e29b-41d4-a716-446655440000' });
      const res = mockResponse();
      const next = mockNext();

      taskController.updateTask(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          message: 'Task not found'
        })
      }));
    });
  });

  describe('deleteTask', () => {
    let existingTask: any;

    beforeEach(() => {
      existingTask = taskService.createTask({ title: 'Task to delete' });
    });

    it('should delete a task successfully', () => {
      const req = mockRequest({}, { id: existingTask.id });
      const res = mockResponse();
      const next = mockNext();

      taskController.deleteTask(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: 'Task deleted successfully',
        data: null,
        meta: expect.objectContaining({
          timestamp: expect.any(String),
          requestId: 'test-request-id'
        })
      }));
    });

    it('should return 404 when task does not exist', () => {
      const req = mockRequest({}, { id: '550e8400-e29b-41d4-a716-446655440000' });
      const res = mockResponse();
      const next = mockNext();

      taskController.deleteTask(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          message: 'Task not found'
        })
      }));
    });
  });
});