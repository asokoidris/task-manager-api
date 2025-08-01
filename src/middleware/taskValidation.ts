import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { TaskStatus } from '../models/Task';
import { AppError } from './errorHandler';

// Joi schemas
const createTaskSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(1)
    .max(255)
    .required()
    .messages({
      'string.empty': 'Title cannot be empty',
      'string.min': 'Title cannot be empty',
      'string.max': 'Title cannot exceed 255 characters',
      'any.required': 'Title is required'
    }),
  
  description: Joi.string()
    .max(1000)
    .optional()
    .messages({
      'string.max': 'Description cannot exceed 1000 characters'
    }),
  
  status: Joi.string()
    .valid(...Object.values(TaskStatus))
    .optional()
    .messages({
      'any.only': `Invalid status. Must be one of: ${Object.values(TaskStatus).join(', ')}`
    })
});

const updateTaskSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(1)
    .max(255)
    .optional()
    .messages({
      'string.empty': 'Title cannot be empty',
      'string.min': 'Title cannot be empty',
      'string.max': 'Title cannot exceed 255 characters'
    }),
  
  description: Joi.string()
    .max(1000)
    .optional()
    .messages({
      'string.max': 'Description cannot exceed 1000 characters'
    }),
  
  status: Joi.string()
    .valid(...Object.values(TaskStatus))
    .optional()
    .messages({
      'any.only': `Invalid status. Must be one of: ${Object.values(TaskStatus).join(', ')}`
    })
}).min(1).messages({
  'object.min': 'At least one field (title, description, or status) must be provided for update'
});

const taskIdSchema = Joi.object({
  id: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Invalid task ID format',
      'any.required': 'Task ID is required'
    })
});

const paginationSchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .optional()
    .messages({
      'number.base': 'Page must be a number',
      'number.integer': 'Page must be an integer',
      'number.min': 'Page must be greater than 0'
    }),
  
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .optional()
    .messages({
      'number.base': 'Limit must be a number',
      'number.integer': 'Limit must be an integer',
      'number.min': 'Limit must be greater than 0',
      'number.max': 'Limit cannot exceed 100'
    }),
  
  status: Joi.string()
    .valid(...Object.values(TaskStatus))
    .optional()
    .messages({
      'any.only': `Invalid status filter. Must be one of: ${Object.values(TaskStatus).join(', ')}`
    })
}).unknown(false);

// Validation middleware functions
export const validateCreateTask = (req: Request, _res: Response, next: NextFunction): void => {
  const { error } = createTaskSchema.validate(req.body);
  
  if (error) {
    throw new AppError(error.details[0].message, 400);
  }
  
  next();
};

export const validateUpdateTask = (req: Request, _res: Response, next: NextFunction): void => {
  const { error } = updateTaskSchema.validate(req.body);
  
  if (error) {
    throw new AppError(error.details[0].message, 400);
  }
  
  next();
};

export const validateTaskId = (req: Request, _res: Response, next: NextFunction): void => {
  const { error } = taskIdSchema.validate(req.params);
  
  if (error) {
    throw new AppError(error.details[0].message, 400);
  }
  
  next();
};

export const validateQueryParams = (req: Request, _res: Response, next: NextFunction): void => {
  // Convert string query params to numbers where appropriate
  const query: any = { ...req.query };
  if (query.page) query.page = parseInt(query.page as string);
  if (query.limit) query.limit = parseInt(query.limit as string);
  
  const { error } = paginationSchema.validate(query);
  
  if (error) {
    throw new AppError(error.details[0].message, 400);
  }
  
  next();
};