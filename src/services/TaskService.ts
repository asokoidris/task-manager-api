import { TaskRepository } from '../repositories/TaskRepository';
import { Task, CreateTaskRequest, UpdateTaskRequest, TaskQueryParams, PaginatedResponse, TaskStatus } from '../models/Task';

export class TaskService {

  constructor(private taskRepository: TaskRepository) {}


   /**
   * @description - Creates a new task after validating the task data
   * @param {CreateTaskRequest} taskData - The data needed to create a task
   * @returns {Task} - The created task object
   */
  createTask(taskData: CreateTaskRequest): Task {
    this.validateCreateTaskData(taskData);
    return this.taskRepository.create(taskData);
  }


 /**
   * @description - Retrieves a single task by its unique ID
   * @param {string} id - The task UUID
   * @returns {Task | null} - The task object or null if not found
   */
  getTaskById(id: string): Task | null {
    this.validateUUID(id);
    return this.taskRepository.findById(id);
  }


 /**
   * @description - Retrieves a paginated list of tasks, optionally filtered by status
   * @param {TaskQueryParams} params - Query parameters including status, page, and limit
   * @returns {PaginatedResponse<Task>} - Paginated response of tasks
   */
  getAllTasks(params: TaskQueryParams): PaginatedResponse<Task> {
    const { status, page = 1, limit = 10 } = params;

    this.validatePaginationParams(page, limit);
    if (status) {
      this.validateTaskStatus(status);
    }

    const { tasks, total } = this.taskRepository.findAll(
      status ? { status } : undefined,
      { page, limit }
    );

    return {
      data: tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }


 /**
   * @description - Updates an existing task by its ID after validating input
   * @param {string} id - Task UUID
   * @param {UpdateTaskRequest} updateData - Fields to update
   * @returns {Task | null} - The updated task or null if not found
   */
  updateTask(id: string, updateData: UpdateTaskRequest): Task | null {
    this.validateUUID(id);
    this.validateUpdateTaskData(updateData);
    
    if (!this.taskRepository.exists(id)) {
      return null;
    }

    return this.taskRepository.update(id, updateData);
  }


  /**
   * @description - Deletes a task using its ID
   * @param {string} id - Task UUID
   * @returns {boolean} - True if deleted, false otherwise
   */
  deleteTask(id: string): boolean {
    this.validateUUID(id);
    return this.taskRepository.delete(id);
  }


  /**
   * @description - Validates data used to create a task
   * @param {CreateTaskRequest} data - Task creation data
   * @throws Will throw an error if validation fails
   */
  private validateCreateTaskData(data: CreateTaskRequest): void {
    if (!data.title || data.title.trim().length === 0) {
      throw new Error('Title is required and cannot be empty');
    }

    if (data.title.length > 255) {
      throw new Error('Title cannot exceed 255 characters');
    }

    if (data.description && data.description.length > 1000) {
      throw new Error('Description cannot exceed 1000 characters');
    }

    if (data.status) {
      this.validateTaskStatus(data.status);
    }
  }


  /**
   * @description - Validates data used to update a task
   * @param {UpdateTaskRequest} data - Task update data
   * @throws Will throw an error if validation fails
   */
  private validateUpdateTaskData(data: UpdateTaskRequest): void {
    if (data.title !== undefined) {
      if (!data.title || data.title.trim().length === 0) {
        throw new Error('Title cannot be empty');
      }
      if (data.title.length > 255) {
        throw new Error('Title cannot exceed 255 characters');
      }
    }

    if (data.description !== undefined && data.description.length > 1000) {
      throw new Error('Description cannot exceed 1000 characters');
    }

    if (data.status) {
      this.validateTaskStatus(data.status);
    }
  }

 /**
   * @description - Validates the task status value
   * @param {string} status - Task status to check
   * @throws Will throw an error if status is invalid
   */ 
  private validateTaskStatus(status: string): void {
    if (!Object.values(TaskStatus).includes(status as TaskStatus)) {
      throw new Error(`Invalid status. Must be one of: ${Object.values(TaskStatus).join(', ')}`);
    }
  }


 /**
   * @description - Validates whether the provided ID is in UUID format
   * @param {string} id - Task ID
   * @throws Will throw an error if ID is not a valid UUID
   */ 
  private validateUUID(id: string): void {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      throw new Error('Invalid task ID format');
    }
  }

   /**
   * @description - Validates pagination values for page and limit
   * @param {number} page - Current page number
   * @param {number} limit - Number of items per page
   * @throws Will throw an error if values are out of acceptable range
   */
  private validatePaginationParams(page: number, limit: number): void {
    if (page < 1) {
      throw new Error('Page must be greater than 0');
    }

    if (limit < 1 || limit > 100) {
      throw new Error('Limit must be between 1 and 100');
    }
  }
}