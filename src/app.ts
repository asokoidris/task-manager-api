import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import taskRoutes from './routes/taskRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { validateJsonContent, validateRequestSize } from './middleware/validation';
import { requestIdMiddleware } from './middleware/requestId';
import { generalLimiter } from './middleware/rateLimiter';
import { config } from './config/environment';
import { ResponseHandler } from './utils/responseHandler';
import { httpLogger } from './utils/logger';
import { swaggerSpec } from './config/swagger';

const app = express();

// Trust proxy for rate limiting behind reverse proxies
app.set('trust proxy', 1);

// Early middleware - security and parsing
app.use(helmet());
app.use(cors({ origin: config.api.corsOrigin }));
app.use(compression());
app.use(requestIdMiddleware);
app.use(generalLimiter);

// Logging middleware
app.use(morgan('combined', {
  stream: { write: (message) => httpLogger.info(message.trim()) }
}));

// Body parsing
app.use(express.json({ limit: config.api.maxRequestSize }));
app.use(express.urlencoded({ extended: true, limit: config.api.maxRequestSize }));

app.use(validateRequestSize);

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Task Manager API Documentation'
}));

// Health check endpoint
app.get('/health', (req, res) => {
  const healthData = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.npm_package_version || '1.0.0',
    environment: config.server.nodeEnv
  };
  
  return ResponseHandler.success(res, healthData, 'Task Manager API is running');
});

// API routes with versioning
app.use(`/${config.api.version}/tasks`, validateJsonContent, taskRoutes);

// Legacy support for non-versioned routes
app.use('/tasks', validateJsonContent, taskRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;