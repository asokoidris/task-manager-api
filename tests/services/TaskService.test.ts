import { TaskService } from '../../src/services/TaskService';
import { TaskRepository } from '../../src/repositories/TaskRepository';
import { TaskStatus, CreateTaskRequest, UpdateTaskRequest } from '../../src/models/Task';

describe('TaskService', () => {
  let taskService: TaskService;
  let taskRepository: TaskRepository;

  beforeEach(() => {
    taskRepository = new TaskRepository();
    taskService = new TaskService(taskRepository);
  });

  describe('createTask', () => {
    const validTaskData: CreateTaskRequest = {
      title: 'Test Task',
      description: 'Test description',
      status: TaskStatus.PENDING
    };

    it('should create a task successfully', () => {
      const task = taskService.createTask(validTaskData);

      expect(task).toBeDefined();
      expect(task.title).toBe(validTaskData.title);
      expect(task.description).toBe(validTaskData.description);
      expect(task.status).toBe(validTaskData.status);
      expect(task.id).toBeDefined();
      expect(task.createdAt).toBeDefined();
      expect(task.updatedAt).toBeDefined();
    });

    it('should create a task without description', () => {
      const taskData = { title: 'Test Task' };
      const task = taskService.createTask(taskData);

      expect(task).toBeDefined();
      expect(task.title).toBe(taskData.title);
      expect(task.description).toBeUndefined();
      expect(task.status).toBe(TaskStatus.PENDING);
    });

    it('should throw error when title is empty', () => {
      const taskData = { title: '' };

      expect(() => taskService.createTask(taskData)).toThrow('Title is required and cannot be empty');
    });

    it('should throw error when title is only whitespace', () => {
      const taskData = { title: '   ' };

      expect(() => taskService.createTask(taskData)).toThrow('Title is required and cannot be empty');
    });

    it('should throw error when title exceeds 255 characters', () => {
      const taskData = { title: 'a'.repeat(256) };

      expect(() => taskService.createTask(taskData)).toThrow('Title cannot exceed 255 characters');
    });

    it('should throw error when description exceeds 1000 characters', () => {
      const taskData = {
        title: 'Test Task',
        description: 'a'.repeat(1001)
      };

      expect(() => taskService.createTask(taskData)).toThrow('Description cannot exceed 1000 characters');
    });

    it('should throw error when status is invalid', () => {
      const taskData = {
        title: 'Test Task',
        status: 'invalid-status' as TaskStatus
      };

      expect(() => taskService.createTask(taskData)).toThrow('Invalid status. Must be one of: pending, in-progress, completed');
    });
  });

  describe('getTaskById', () => {
    it('should return task when it exists', () => {
      const createdTask = taskService.createTask({ title: 'Test Task' });
      const foundTask = taskService.getTaskById(createdTask.id);

      expect(foundTask).toBeDefined();
      expect(foundTask?.id).toBe(createdTask.id);
    });

    it('should return null when task does not exist', () => {
      const task = taskService.getTaskById('550e8400-e29b-41d4-a716-446655440000');

      expect(task).toBeNull();
    });

    it('should throw error when id is invalid UUID', () => {
      expect(() => taskService.getTaskById('invalid-id')).toThrow('Invalid task ID format');
    });
  });

  describe('getAllTasks', () => {
    beforeEach(() => {
      taskService.createTask({ title: 'Task 1', status: TaskStatus.PENDING });
      taskService.createTask({ title: 'Task 2', status: TaskStatus.IN_PROGRESS });
      taskService.createTask({ title: 'Task 3', status: TaskStatus.COMPLETED });
    });

    it('should return all tasks with default pagination', () => {
      const result = taskService.getAllTasks({});

      expect(result.data).toHaveLength(3);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(10);
      expect(result.pagination.total).toBe(3);
      expect(result.pagination.totalPages).toBe(1);
    });

    it('should filter tasks by status', () => {
      const result = taskService.getAllTasks({ status: TaskStatus.PENDING });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].status).toBe(TaskStatus.PENDING);
      expect(result.pagination.total).toBe(1);
    });

    it('should paginate results correctly', () => {
      const result = taskService.getAllTasks({ page: 1, limit: 2 });

      expect(result.data).toHaveLength(2);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(2);
      expect(result.pagination.total).toBe(3);
      expect(result.pagination.totalPages).toBe(2);
    });

    it('should throw error when page is less than 1', () => {
      expect(() => taskService.getAllTasks({ page: 0 })).toThrow('Page must be greater than 0');
    });

    it('should throw error when limit is less than 1', () => {
      expect(() => taskService.getAllTasks({ limit: 0 })).toThrow('Limit must be between 1 and 100');
    });

    it('should throw error when limit exceeds 100', () => {
      expect(() => taskService.getAllTasks({ limit: 101 })).toThrow('Limit must be between 1 and 100');
    });

    it('should throw error when status is invalid', () => {
      expect(() => taskService.getAllTasks({ status: 'invalid' as TaskStatus })).toThrow('Invalid status. Must be one of: pending, in-progress, completed');
    });
  });

  describe('updateTask', () => {
    let existingTask: any;

    beforeEach(() => {
      existingTask = taskService.createTask({ title: 'Original Task', description: 'Original description' });
    });

    it('should update task successfully', () => {
      const updateData: UpdateTaskRequest = {
        title: 'Updated Task',
        description: 'Updated description',
        status: TaskStatus.IN_PROGRESS
      };

      const updatedTask = taskService.updateTask(existingTask.id, updateData);

      expect(updatedTask).toBeDefined();
      expect(updatedTask?.title).toBe(updateData.title);
      expect(updatedTask?.description).toBe(updateData.description);
      expect(updatedTask?.status).toBe(updateData.status);
      expect(updatedTask?.updatedAt).not.toBe(existingTask.updatedAt);
    });

    it('should update only provided fields', () => {
      const updateData: UpdateTaskRequest = { title: 'Updated Title' };

      const updatedTask = taskService.updateTask(existingTask.id, updateData);

      expect(updatedTask?.title).toBe(updateData.title);
      expect(updatedTask?.description).toBe(existingTask.description);
      expect(updatedTask?.status).toBe(existingTask.status);
    });

    it('should return null when task does not exist', () => {
      const updateData: UpdateTaskRequest = { title: 'Updated Task' };
      const result = taskService.updateTask('550e8400-e29b-41d4-a716-446655440000', updateData);

      expect(result).toBeNull();
    });

    it('should throw error when id is invalid UUID', () => {
      const updateData: UpdateTaskRequest = { title: 'Updated Task' };

      expect(() => taskService.updateTask('invalid-id', updateData)).toThrow('Invalid task ID format');
    });

    it('should throw error when title is empty', () => {
      const updateData: UpdateTaskRequest = { title: '' };

      expect(() => taskService.updateTask(existingTask.id, updateData)).toThrow('Title cannot be empty');
    });

    it('should throw error when title is only whitespace', () => {
      const updateData: UpdateTaskRequest = { title: '   ' };

      expect(() => taskService.updateTask(existingTask.id, updateData)).toThrow('Title cannot be empty');
    });

    it('should throw error when title exceeds 255 characters', () => {
      const updateData: UpdateTaskRequest = { title: 'a'.repeat(256) };

      expect(() => taskService.updateTask(existingTask.id, updateData)).toThrow('Title cannot exceed 255 characters');
    });

    it('should throw error when description exceeds 1000 characters', () => {
      const updateData: UpdateTaskRequest = { description: 'a'.repeat(1001) };

      expect(() => taskService.updateTask(existingTask.id, updateData)).toThrow('Description cannot exceed 1000 characters');
    });

    it('should throw error when status is invalid', () => {
      const updateData: UpdateTaskRequest = { status: 'invalid-status' as TaskStatus };

      expect(() => taskService.updateTask(existingTask.id, updateData)).toThrow('Invalid status. Must be one of: pending, in-progress, completed');
    });
  });

  describe('deleteTask', () => {
    let existingTask: any;

    beforeEach(() => {
      existingTask = taskService.createTask({ title: 'Task to delete' });
    });

    it('should delete task successfully', () => {
      const result = taskService.deleteTask(existingTask.id);

      expect(result).toBe(true);
      expect(taskService.getTaskById(existingTask.id)).toBeNull();
    });

    it('should return false when task does not exist', () => {
      const result = taskService.deleteTask('550e8400-e29b-41d4-a716-446655440000');

      expect(result).toBe(false);
    });

    it('should throw error when id is invalid UUID', () => {
      expect(() => taskService.deleteTask('invalid-id')).toThrow('Invalid task ID format');
    });
  });
});