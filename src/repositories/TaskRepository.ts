import { v4 as uuidv4 } from 'uuid';
import {
  Task,
  TaskStatus,
  CreateTaskRequest,
  UpdateTaskRequest,
  FilterParams,
  PaginationParams
} from '../models/Task';

/**
 * @description In-memory repository layer that handles CRUD operations for Task entities.
 * Acts as the data persistence layer by storing tasks in a Map (key-value) structure.
 */
export class TaskRepository {
  private tasks: Map<string, Task> = new Map();

  /**
   * @description Creates and stores a new task in the in-memory data store.
   * @param {CreateTaskRequest} taskData - The payload for creating a task.
   * @returns {Task} - The newly created task.
   */
  create(taskData: CreateTaskRequest): Task {
    const now = new Date();
    const task: Task = {
      id: uuidv4(),
      title: taskData.title,
      description: taskData.description,
      status: taskData.status || TaskStatus.PENDING,
      createdAt: now,
      updatedAt: now
    };

    this.tasks.set(task.id, task);
    return task;
  }

  /**
   * @description Retrieves a task by its unique ID.
   * @param {string} id - The task ID.
   * @returns {Task | null} - The found task or null if not found.
   */
  findById(id: string): Task | null {
    return this.tasks.get(id) || null;
  }

  /**
   * @description Returns tasks based on optional filter and pagination parameters.
   * @param {FilterParams} [filters] - Optional filter object (e.g., status).
   * @param {PaginationParams} [pagination] - Pagination settings.
   * @returns {{ tasks: Task[], total: number }} - Paginated and filtered list of tasks.
   */
  findAll(
    filters?: FilterParams,
    pagination?: PaginationParams
  ): { tasks: Task[]; total: number } {
    let allTasks = Array.from(this.tasks.values());

    // Filter by status if provided
    if (filters?.status) {
      allTasks = allTasks.filter(task => task.status === filters.status);
    }

    const total = allTasks.length;

    // Apply pagination if specified
    if (pagination) {
      const startIndex = (pagination.page - 1) * pagination.limit;
      const endIndex = startIndex + pagination.limit;
      allTasks = allTasks.slice(startIndex, endIndex);
    }

    return { tasks: allTasks, total };
  }

  /**
   * @description Updates a task with the given ID using the provided data.
   * @param {string} id - The ID of the task to update.
   * @param {UpdateTaskRequest} updateData - The fields to update.
   * @returns {Task | null} - The updated task or null if the task doesn't exist.
   */
  update(id: string, updateData: UpdateTaskRequest): Task | null {
    const existingTask = this.tasks.get(id);
    if (!existingTask) {
      return null;
    }

    const updatedTask: Task = {
      ...existingTask,
      ...updateData,
      updatedAt: new Date()
    };

    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  /**
   * @description Deletes a task by its ID.
   * @param {string} id - The ID of the task to delete.
   * @returns {boolean} - True if deleted successfully; false if task not found.
   */
  delete(id: string): boolean {
    return this.tasks.delete(id);
  }

  /**
   * @description Checks whether a task with the given ID exists.
   * @param {string} id - The task ID to check.
   * @returns {boolean} - True if the task exists, false otherwise.
   */
  exists(id: string): boolean {
    return this.tasks.has(id);
  }

  /**
   * @description Returns the total number of tasks in the store.
   * @returns {number} - Total task count.
   */
  count(): number {
    return this.tasks.size;
  }
}
