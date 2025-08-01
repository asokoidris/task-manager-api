import request from 'supertest';
import app from '../../src/app';
import { TaskStatus } from '../../src/models/Task';

describe('Task API Integration Tests', () => {
  let createdTaskId: string;

  describe('POST /tasks', () => {
    it('should create a new task', async () => {
      const taskData = {
        title: 'Integration Test Task',
        description: 'Test description',
        status: TaskStatus.PENDING
      };

      const response = await request(app)
        .post('/tasks')
        .send(taskData)
        .expect(201);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Task created successfully',
        data: {
          title: taskData.title,
          description: taskData.description,
          status: taskData.status,
          id: expect.any(String),
          createdAt: expect.any(String),
          updatedAt: expect.any(String)
        }
      });

      createdTaskId = response.body.data.id;
    });

    it('should create a task with minimal data', async () => {
      const taskData = { title: 'Minimal Task' };

      const response = await request(app)
        .post('/tasks')
        .send(taskData)
        .expect(201);

      expect(response.body.data.title).toBe(taskData.title);
      expect(response.body.data.status).toBe(TaskStatus.PENDING);
    });

    it('should return 400 for invalid task data', async () => {
      const taskData = { title: '' };

      const response = await request(app)
        .post('/tasks')
        .send(taskData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Title cannot be empty');
    });

    it('should return 400 for invalid status', async () => {
      const taskData = {
        title: 'Test Task',
        status: 'invalid-status'
      };

      const response = await request(app)
        .post('/tasks')
        .send(taskData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid status');
    });
  });

  describe('GET /tasks/:id', () => {
    beforeEach(async () => {
      const taskData = { title: 'Test Task for GET' };
      const response = await request(app)
        .post('/tasks')
        .send(taskData);
      createdTaskId = response.body.data.id;
    });

    it('should get a task by id', async () => {
      const response = await request(app)
        .get(`/tasks/${createdTaskId}`)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          id: createdTaskId,
          title: 'Test Task for GET'
        }
      });
    });

    it('should return 404 for non-existent task', async () => {
      const response = await request(app)
        .get('/tasks/550e8400-e29b-41d4-a716-446655440000')
        .expect(404);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          message: 'Task not found'
        }
      });
    });

    it('should return 400 for invalid UUID format', async () => {
      const response = await request(app)
        .get('/tasks/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid task ID format');
    });
  });

  describe('GET /tasks', () => {
    beforeEach(async () => {
      await request(app).post('/tasks').send({ title: 'Task 1', status: TaskStatus.PENDING });
      await request(app).post('/tasks').send({ title: 'Task 2', status: TaskStatus.IN_PROGRESS });
      await request(app).post('/tasks').send({ title: 'Task 3', status: TaskStatus.COMPLETED });
    });

    it('should get all tasks with default pagination', async () => {
      const response = await request(app)
        .get('/tasks')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Tasks retrieved successfully',
        data: expect.any(Array),
        pagination: {
          page: 1,
          limit: 10,
          total: expect.any(Number),
          totalPages: expect.any(Number)
        }
      });

      expect(response.body.data.length).toBeGreaterThanOrEqual(3);
    });

    it('should filter tasks by status', async () => {
      const response = await request(app)
        .get('/tasks')
        .query({ status: TaskStatus.PENDING })
        .expect(200);

      expect(response.body.data.every((task: any) => task.status === TaskStatus.PENDING)).toBe(true);
    });

    it('should paginate results', async () => {
      const response = await request(app)
        .get('/tasks')
        .query({ page: 1, limit: 2 })
        .expect(200);

      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
      expect(response.body.data.length).toBeLessThanOrEqual(2);
    });

    it('should return 400 for invalid pagination parameters', async () => {
      const response = await request(app)
        .get('/tasks')
        .query({ page: 0 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Page must be greater than 0');
    });

    it('should return 400 for invalid status filter', async () => {
      const response = await request(app)
        .get('/tasks')
        .query({ status: 'invalid-status' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid status');
    });
  });

  describe('PUT /tasks/:id', () => {
    beforeEach(async () => {
      const taskData = { title: 'Task to Update', description: 'Original description' };
      const response = await request(app)
        .post('/tasks')
        .send(taskData);
      createdTaskId = response.body.data.id;
    });

    it('should update a task', async () => {
      const updateData = {
        title: 'Updated Task',
        description: 'Updated description',
        status: TaskStatus.IN_PROGRESS
      };

      const response = await request(app)
        .put(`/tasks/${createdTaskId}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Task updated successfully',
        data: {
          id: createdTaskId,
          title: updateData.title,
          description: updateData.description,
          status: updateData.status
        }
      });
    });

    it('should partially update a task', async () => {
      const updateData = { title: 'Partially Updated Task' };

      const response = await request(app)
        .put(`/tasks/${createdTaskId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.data.title).toBe(updateData.title);
      expect(response.body.data.description).toBe('Original description');
    });

    it('should return 404 for non-existent task', async () => {
      const updateData = { title: 'Updated Task' };

      const response = await request(app)
        .put('/tasks/550e8400-e29b-41d4-a716-446655440000')
        .send(updateData)
        .expect(404);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          message: 'Task not found'
        }
      });
    });

    it('should return 400 for invalid update data', async () => {
      const updateData = { title: '' };

      const response = await request(app)
        .put(`/tasks/${createdTaskId}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Title cannot be empty');
    });

    it('should return 400 for invalid UUID format', async () => {
      const updateData = { title: 'Updated Task' };

      const response = await request(app)
        .put('/tasks/invalid-id')
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid task ID format');
    });
  });

  describe('DELETE /tasks/:id', () => {
    beforeEach(async () => {
      const taskData = { title: 'Task to Delete' };
      const response = await request(app)
        .post('/tasks')
        .send(taskData);
      createdTaskId = response.body.data.id;
    });

    it('should delete a task', async () => {
      const response = await request(app)
        .delete(`/tasks/${createdTaskId}`)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Task deleted successfully'
      });

      await request(app)
        .get(`/tasks/${createdTaskId}`)
        .expect(404);
    });

    it('should return 404 for non-existent task', async () => {
      const response = await request(app)
        .delete('/tasks/550e8400-e29b-41d4-a716-446655440000')
        .expect(404);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          message: 'Task not found'
        }
      });
    });

    it('should return 400 for invalid UUID format', async () => {
      const response = await request(app)
        .delete('/tasks/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid task ID format');
    });
  });

  describe('Versioned API routes', () => {
    it('should work with versioned routes', async () => {
      const taskData = { title: 'Versioned API Task' };

      const response = await request(app)
        .post('/v1/tasks')
        .send(taskData)
        .expect(201);

      expect(response.body.data.title).toBe(taskData.title);
    });
  });

  describe('Health check endpoint', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Task Manager API is running',
        data: {
          status: 'healthy',
          timestamp: expect.any(String),
          uptime: expect.any(Number),
          memory: expect.any(Object),
          version: expect.any(String),
          environment: expect.any(String)
        }
      });
    });
  });

  describe('Rate limiting', () => {
    it('should handle requests within rate limits', async () => {
      const requests = Array(5).fill(null).map(() => 
        request(app).get('/health')
      );

      const responses = await Promise.all(requests);
      
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });
    });
  });

  describe('Error handling', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/non-existent-route')
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/tasks')
        .set('Content-Type', 'application/json')
        .send('{"title": "test"')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});