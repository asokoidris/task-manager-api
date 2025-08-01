import { Router } from 'express';
import { TaskController } from '../controllers/TaskController';
import { TaskService } from '../services/TaskService';
import { TaskRepository } from '../repositories/TaskRepository';
import { 
  validateCreateTask, 
  validateUpdateTask, 
  validateTaskId, 
  validateQueryParams
} from '../middleware/taskValidation';

const taskRepository = new TaskRepository();
const taskService = new TaskService(taskRepository);
const taskController = new TaskController(taskService);

const router = Router();

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTaskRequest'
 *           examples:
 *             basic:
 *               summary: Basic task creation
 *               value:
 *                 title: "Complete project documentation"
 *                 description: "Write comprehensive documentation for the API"
 *                 status: "pending"
 *             minimal:
 *               summary: Minimal task creation
 *               value:
 *                 title: "Review code changes"
 *     responses:
 *       201:
 *         description: Task created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Task'
 *             example:
 *               success: true
 *               message: "Task created successfully"
 *               data:
 *                 id: "123e4567-e89b-12d3-a456-426614174000"
 *                 title: "Complete project documentation"
 *                 description: "Write comprehensive documentation for the API"
 *                 status: "pending"
 *                 createdAt: "2023-12-01T10:00:00.000Z"
 *                 updatedAt: "2023-12-01T10:00:00.000Z"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post('/', validateCreateTask, taskController.createTask);

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: Get all tasks with optional filtering and pagination
 *     tags: [Tasks]
 *     parameters:
 *       - $ref: '#/components/parameters/StatusQuery'
 *       - $ref: '#/components/parameters/PageQuery'
 *       - $ref: '#/components/parameters/LimitQuery'
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedTaskResponse'
 *             example:
 *               success: true
 *               message: "Tasks retrieved successfully"
 *               data:
 *                 - id: "123e4567-e89b-12d3-a456-426614174000"
 *                   title: "Complete project documentation"
 *                   description: "Write comprehensive documentation for the API"
 *                   status: "pending"
 *                   createdAt: "2023-12-01T10:00:00.000Z"
 *                   updatedAt: "2023-12-01T10:00:00.000Z"
 *                 - id: "123e4567-e89b-12d3-a456-426614174001"
 *                   title: "Review code changes"
 *                   status: "in-progress"
 *                   createdAt: "2023-12-01T11:00:00.000Z"
 *                   updatedAt: "2023-12-01T12:00:00.000Z"
 *               pagination:
 *                 page: 1
 *                 limit: 10
 *                 total: 2
 *                 totalPages: 1
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/', validateQueryParams, taskController.getAllTasks);

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Get a task by ID
 *     tags: [Tasks]
 *     parameters:
 *       - $ref: '#/components/parameters/TaskId'
 *     responses:
 *       200:
 *         description: Task retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Task'
 *             example:
 *               success: true
 *               message: "Task retrieved successfully"
 *               data:
 *                 id: "123e4567-e89b-12d3-a456-426614174000"
 *                 title: "Complete project documentation"
 *                 description: "Write comprehensive documentation for the API"
 *                 status: "pending"
 *                 createdAt: "2023-12-01T10:00:00.000Z"
 *                 updatedAt: "2023-12-01T10:00:00.000Z"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:id', validateTaskId, taskController.getTaskById);

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Update a task by ID
 *     tags: [Tasks]
 *     parameters:
 *       - $ref: '#/components/parameters/TaskId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateTaskRequest'
 *           examples:
 *             complete_update:
 *               summary: Complete task update
 *               value:
 *                 title: "Complete project documentation - Updated"
 *                 description: "Write comprehensive documentation for the API including examples"
 *                 status: "in-progress"
 *             status_only:
 *               summary: Status update only
 *               value:
 *                 status: "completed"
 *             partial_update:
 *               summary: Partial update
 *               value:
 *                 title: "Updated title"
 *                 description: "Updated description"
 *     responses:
 *       200:
 *         description: Task updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Task'
 *             example:
 *               success: true
 *               message: "Task updated successfully"
 *               data:
 *                 id: "123e4567-e89b-12d3-a456-426614174000"
 *                 title: "Complete project documentation - Updated"
 *                 description: "Write comprehensive documentation for the API including examples"
 *                 status: "in-progress"
 *                 createdAt: "2023-12-01T10:00:00.000Z"
 *                 updatedAt: "2023-12-01T14:30:00.000Z"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.put('/:id', validateTaskId, validateUpdateTask, taskController.updateTask);

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Delete a task by ID
 *     tags: [Tasks]
 *     parameters:
 *       - $ref: '#/components/parameters/TaskId'
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *             example:
 *               success: true
 *               message: "Task deleted successfully"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.delete('/:id', validateTaskId, taskController.deleteTask);

export default router;