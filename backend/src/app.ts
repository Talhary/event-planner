import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';
import { StatusCodes } from 'http-status-codes';
import { errorHandler } from './middleware/errorHandler';
import authRouter from './modules/auth/auth';
import usersRouter from './modules/users/users';
import categoriesRouter from './modules/categories/categories';
import eventsRouter from './modules/events/events';
import ticketsRouter from './modules/tickets/tickets';
import reviewsRouter from './modules/reviews/reviews';
import reportsRouter from './modules/reports/reports';
import payoutsRouter from './modules/payouts/payouts';
import supportRouter from './modules/support/support';
import applicationsRouter from './modules/applications/applications';
import adminRouter from './modules/admin/admin';
import mediaRouter from './modules/media/media';
import { client } from './db';
import { redis } from './config/redis';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';

const app = express();

// Security HTTP headers
app.use(helmet());

// Enable CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
}));

// Body parser
app.use(express.json());

// Prevent HTTP Parameter Pollution
app.use(hpp());

// Rate limiting: Global (100 requests per minute)
const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many requests, please try again later.',
    },
  },
});
app.use(globalLimiter);

// Rate limiting: Authentication routes (10 requests per 15 minutes)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_AUTH_REQUESTS',
      message: 'Too many auth attempts. Please try again after 15 minutes.',
    },
  },
});
app.use('/api/v1/auth', authLimiter);

// Register routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/users', usersRouter);
app.use('/api/v1/categories', categoriesRouter);
app.use('/api/v1/events', eventsRouter);
app.use('/api/v1/tickets', ticketsRouter);
app.use('/api/v1/reviews', reviewsRouter);
app.use('/api/v1/reports', reportsRouter);
app.use('/api/v1/payouts', payoutsRouter);
app.use('/api/v1/support-tickets', supportRouter);
app.use('/api/v1/organizer-applications', applicationsRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/media', mediaRouter);

// Swagger API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check endpoint
app.get('/health', async (req, res) => {
  let dbStatus = 'connected';
  let redisStatus = 'connected';

  try {
    await client`SELECT 1`;
  } catch (e) {
    dbStatus = 'disconnected';
  }

  try {
    await redis.ping();
  } catch (e) {
    redisStatus = 'disconnected';
  }

  const isHealthy = dbStatus === 'connected' && redisStatus === 'connected';

  res.status(isHealthy ? 200 : 500).json({
    status: isHealthy ? 'healthy' : 'unhealthy',
    uptime: `${process.uptime()}s`,
    timestamp: new Date().toISOString(),
    services: {
      database: dbStatus,
      redis: redisStatus,
      bullmq: 'active',
    },
  });
});

// Undefined routes fallback
app.use('*', (req, res) => {
  res.status(StatusCodes.NOT_FOUND).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Cannot find ${req.originalUrl} on this server`,
    },
  });
});

// Centralized error handling middleware
app.use(errorHandler);

export default app;
