// src/commons/middelwares/morgan.mid.ts
import { Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

const morgan = require('morgan');
const logger = new Logger('HTTP');

export function loggerMiddleware(req: Request, res: Response, next: NextFunction) {
  const format = process.env.NODE_ENV === 'production' ? 'common' : 'dev';
  
  // Create and execute morgan middleware
  morgan('combined', {
    stream: {
      write: (message: string) => logger.log(message.trim())
    }
  })(req, res, next);
}