import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './utils/env';
import apiRouter from './routes/index';
import { errorHandler } from './middleware/error.middleware';
import { prisma } from './utils/prisma';

const app = express();

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(','),
    credentials: true,
  })
);

app.use(express.json());

// Rate limiter for auth routes to prevent brute force
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP, please try again after 15 minutes' },
});

app.use('/api/v1/auth', authLimiter);

// API Routes
app.use('/api/v1', apiRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  });
});

// Database readiness endpoint
app.get('/health/db', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ database: 'connected' });
  } catch (_err) {
    res.status(503).json({
      database: 'disconnected',
      message:
        'Cannot reach MySQL database. Please start MySQL using one of:\n' +
        '  Docker:        docker-compose up -d\n' +
        '  Local MySQL:   install MySQL 8, create database showroomsathi, then set DATABASE_URL in backend/.env',
      hint: 'See README.md for full setup instructions',
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Centralized error handler
app.use(errorHandler);

export default app;

if (process.env.NODE_ENV !== 'test') {
  app.listen(env.PORT, async () => {
    console.log(`[ShowroomSathi] Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);

    // Check DB connectivity at startup and warn if unreachable
    try {
      await prisma.$queryRaw`SELECT 1`;
      console.log('[ShowroomSathi] Database connection: OK');
    } catch (_err) {
      console.error('⚠️  WARNING: Cannot reach MySQL database at', env.DATABASE_URL);
      console.error('   Please start MySQL using one of:');
      console.error('   Docker:       docker-compose up -d');
      console.error('   Local MySQL:  install MySQL 8, create database showroomsathi');
      console.error('   Then set DATABASE_URL in backend/.env and restart.');
      console.error('   See README.md for full setup instructions.');
    }
  });
}
