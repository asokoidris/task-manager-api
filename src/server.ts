import app from "./app";
import { config } from "./config/environment";
import { logger } from "./utils/logger";

const server = app.listen(config.server.port, () => {
  logger.info("Task Manager API server started", {
    port: config.server.port,
    environment: config.server.nodeEnv,
    apiVersion: config.api.version,
    docsUrl: `http://localhost:${config.server.port}/api-docs`,
    healthCheck: `http://localhost:${config.server.port}/health`,
    tasksEndpoint: `http://localhost:${config.server.port}/${config.api.version}/tasks`,
    legacyEndpoint: `http://localhost:${config.server.port}/tasks`,
  });
});

process.on("SIGTERM", () => {
  logger.info("SIGTERM received, shutting down gracefully");
  server.close(() => {
    logger.info("Server closed, process terminated");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  logger.info("SIGINT received, shutting down gracefully");
  server.close(() => {
    logger.info("Server closed, process terminated");
    process.exit(0);
  });
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception", {
    error: error.message,
    stack: error.stack,
  });
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection", { reason, promise });
  process.exit(1);
});

export default server;
