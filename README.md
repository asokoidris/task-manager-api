# Task Manager API

A RESTful API for managing tasks built with Node.js, Express, and TypeScript.

## Features

- Full CRUD operations for tasks
- Filter tasks by status
- Pagination support
- Input validation and error handling
- TypeScript for type safety  
- Clean architecture with layered design
- Request logging and monitoring
- Security middleware (Helmet, CORS)
- Interactive API documentation with Swagger UI
- Comprehensive test coverage

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1 Clone the repository

```bash
git clone <repository-url>
cd task-manager-api
```

2 Install dependencies

```bash
npm install
```

3 Start the development server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### API Documentation

Interactive API documentation is available via Swagger UI:

```
http://localhost:3000/api-docs
```

The Swagger documentation provides:
- Complete API reference with examples
- Interactive testing interface
- Request/response schemas
- Parameter descriptions and validation rules

### Production Build

```bash
npm run build
npm start
```

## API Endpoints

### Documentation

- `GET /api-docs` - Interactive Swagger UI documentation

### Health Check

- `GET /health` - Check API status

### Tasks

- `GET /tasks` - List all tasks (with optional filtering and pagination)
- `GET /tasks/:id` - Get a specific task by ID
- `POST /tasks` - Create a new task
- `PUT /tasks/:id` - Update a task
- `DELETE /tasks/:id` - Delete a task

> **Note**: All endpoints are also available with version prefix `/v1/tasks`

## API Usage Examples

### Create a Task

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation",
    "status": "pending"
  }'
```

### Get All Tasks

```bash
curl http://localhost:3000/tasks
```

### Get Tasks with Filtering and Pagination

```bash
curl "http://localhost:3000/tasks?status=completed&page=1&limit=5"
```

### Get a Specific Task

```bash
curl http://localhost:3000/tasks/{task-id}
```

### Update a Task

```bash
curl -X PUT http://localhost:3000/tasks/{task-id} \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated task title",
    "status": "in-progress"
  }'
```

### Delete a Task

```bash
curl -X DELETE http://localhost:3000/tasks/{task-id}
```

## Task Model

```typescript
{
  id: string;           // UUID
  title: string;        // Required, max 255 characters
  description?: string; // Optional, max 1000 characters
  status: "pending" | "in-progress" | "completed";
  createdAt: Date;
  updatedAt: Date;
}
```

## Query Parameters

### Filtering

- `status` - Filter by task status (`pending`, `in-progress`, `completed`)

### Pagination

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)

## Response Format

### Success Response

```json
{
  "success": true,
  "data": {...}
}
```

### Paginated Response

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "message": "Error description"
  }
}
```

## HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `413` - Request Entity Too Large
- `500` - Internal Server Error

## Project Structure

```plaintext
src/
├── config/         # Configuration files
│   ├── environment.ts   # Environment variables
│   └── swagger.ts       # Swagger/OpenAPI configuration
├── controllers/    # Request handlers
├── services/       # Business logic
├── repositories/   # Data access layer
├── models/         # TypeScript interfaces
├── middleware/     # Custom middleware
├── routes/         # Route definitions
├── utils/          # Utility functions
├── app.ts          # Express app setup
└── server.ts       # Server entry point
```

## Development

### Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build production version
- `npm start` - Start production server
- `npm test` - Run test suite
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report

### Environment Variables

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)

## Error Handling

The API includes comprehensive error handling:

- Input validation errors
- UUID format validation
- Request size limits
- Proper HTTP status codes
- Detailed error messages

## Security Features

- Helmet.js for security headers
- CORS protection
- Request size limits
- Input sanitization
- JSON content validation

## Architecture

The application follows a clean, layered architecture:

1. **Controllers** - Handle HTTP requests/responses
2. **Services** - Contain business logic and validation
3. **Repositories** - Manage data access (in-memory storage)
4. **Models** - Define TypeScript interfaces and types

This design ensures separation of concerns and makes the code maintainable and testable.
