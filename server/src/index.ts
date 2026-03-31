import app from './app.js';
import { PORT } from './utils/config.js';
import logger from './utils/logger.js';
import { connectDB } from './services/mongo.service.js';

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      logger.info(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((error: unknown) => {
    if (error instanceof Error) {
      logger.error('Failed to connect to MongoDB: ', error.message);
    } else {
      logger.error('Unknown error: ', error);
    }
  });
  