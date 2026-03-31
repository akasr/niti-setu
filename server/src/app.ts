import express from 'express';
import cors from 'cors';
import { requestLogger, unknownEndpoint, errorHandler } from './utils/middleware.js';
import { authenticateToken } from './utils/auth.middleware.js';
import authRouter from './routes/auth.routes.js';
import profileRouter from './routes/profile.routes.js';
import eligibilityRouter from './routes/eligibility.routes.js';
import schemesRouter from './routes/schemes.router.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

app.use(requestLogger);

app.use('/api/auth', authRouter);
app.use('/api/profile', authenticateToken, profileRouter);
app.use('/api/eligibility', authenticateToken, eligibilityRouter);
app.use('/api/schemes', schemesRouter);

app.use(unknownEndpoint);
app.use(errorHandler);

export default app;
