import { Request, Response, NextFunction } from 'express';
import logger from './logger.js';

const requestLogger = (request: Request, _response: Response, next: NextFunction) => {
  logger.info('Method:', request.method);
  logger.info('Path:  ', request.path);
  logger.info('Body:  ', request.body);
  next();
};

const unknownEndpoint = (_request: Request, response: Response) => {
  response.status(404).send({ error: 'unknown endpoint' });
};

function errorHandler(err: Error, _req: Request, res: Response, next: NextFunction) {
  logger.error('❌ Server error:', err.stack || err.message);

  const status = 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });

  next();
}

export { requestLogger, unknownEndpoint, errorHandler };
