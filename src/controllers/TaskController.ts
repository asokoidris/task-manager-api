import { Request, Response } from 'express';
import { TaskService } from '../services/TaskService';
import { CreateTaskRequest, UpdateTaskRequest, TaskQueryParams, TaskStatus } from '../models/Task';
import { asyncHandler } from '../middleware/errorHandler';
import { ResponseHandler } from '../utils/responseHandler';

export class TaskController {
  constructor(private taskService: TaskService) {}

  
  /**
   * @description - Handles the creation of a new task
   * @param {Request} req - Express request containing task data in the body
   * @param {Response} res - Express response
   * @returns {Response} - JSON response with created task data
   */
  createTask = asyncHandler(async (req: Request, res: Response) => {
    const taskData: CreateTaskRequest = req.body;
    const task = this.taskService.createTask(taskData);

    return ResponseHandler.created(res, task, 'Task created successfully');
  });


   /**
   * @description - Fetches a task by its unique ID
   * @param {Request} req - Express request with task ID in params
   * @param {Response} res - Express response
   * @returns {Response} - JSON response with task data or 404 if not found
   */
  getTaskById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const task = this.taskService.getTaskById(id);

    if (!task) {
      return ResponseHandler.notFound(res, 'Task not found');
    }

    return ResponseHandler.success(res, task);
  });

  
  /**
   * @description - Retrieves a list of tasks with optional filters and pagination
   * @param {Request} req - Express request containing optional query params
   * @param {Response} res - Express response
   * @returns {Response} - JSON paginated response with tasks
   */
  getAllTasks = asyncHandler(async (req: Request, res: Response) => {
    const params: TaskQueryParams = {
      status: req.query.status as TaskStatus,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 10
    };

    const result = this.taskService.getAllTasks(params);

    return ResponseHandler.successPaginated(
      res,
      result.data,
      result.pagination,
      'Tasks retrieved successfully'
    );
  });


    /**
   * @description - Updates a task by its ID
   * @param {Request} req - Express request containing task ID in params and update data in body
   * @param {Response} res - Express response
   * @returns {Response} - JSON response with updated task or 404 if not found
   */
  updateTask = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const updateData: UpdateTaskRequest = req.body;

    const task = this.taskService.updateTask(id, updateData);

    if (!task) {
      return ResponseHandler.notFound(res, 'Task not found');
    }

    return ResponseHandler.success(res, task, 'Task updated successfully');
  });

  
  
  /**
   * @description - Deletes a task by its ID
   * @param {Request} req - Express request containing task ID in params
   * @param {Response} res - Express response
   * @returns {Response} - JSON response confirming deletion or 404 if not found
   */
  deleteTask = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const deleted = this.taskService.deleteTask(id);

    if (!deleted) {
      return ResponseHandler.notFound(res, 'Task not found');
    }

    return ResponseHandler.deleted(res, 'Task deleted successfully');
  });
}