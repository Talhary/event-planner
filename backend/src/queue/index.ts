import { Queue, Worker, Job } from 'bullmq';
import { redisConfig } from '../config/redis';
import logger from '../utils/logger';

// 1. Define queues
export const emailQueue = new Queue('EmailQueue', { connection: redisConfig });
export const ticketQueue = new Queue('TicketQueue', { connection: redisConfig });
export const notificationQueue = new Queue('NotificationQueue', { connection: redisConfig });
export const metricsQueue = new Queue('MetricsQueue', { connection: redisConfig });

// 2. Worker for Email Queue
const emailWorker = new Worker(
  'EmailQueue',
  async (job: Job) => {
    const { to, subject, body } = job.data;
    logger.info({ to, subject }, 'Processing email job mock send');
    // In a real system, you would call nodemailer/SES/SendGrid here
  },
  { connection: redisConfig }
);

// 3. Worker for Ticket Queue
const ticketWorker = new Worker(
  'TicketQueue',
  async (job: Job) => {
    const { ticketId, attendeeId, eventId } = job.data;
    logger.info({ ticketId, attendeeId, eventId }, 'Generating ticket QR code & PDF receipt');
    // Real generation logic would go here
  },
  { connection: redisConfig }
);

// 4. Worker for Notification Queue
const notificationWorker = new Worker(
  'NotificationQueue',
  async (job: Job) => {
    const { eventId, userId, message } = job.data;
    logger.info({ eventId, userId, message }, 'Broadcasting push notification');
    // Real push notification (Expo Push API or Firebase) would go here
  },
  { connection: redisConfig }
);

// 5. Worker for Metrics Queue
const metricsWorker = new Worker(
  'MetricsQueue',
  async (job: Job) => {
    const { metricName, value, metadata } = job.data;
    logger.info({ metricName, value, metadata }, 'Shipping metric to analytical backend');
  },
  { connection: redisConfig }
);

// Log worker errors
const workers = [emailWorker, ticketWorker, notificationWorker, metricsWorker];
workers.forEach((worker) => {
  worker.on('failed', (job, err) => {
    logger.error({ jobId: job?.id, err, queue: worker.name }, 'Queue job failed');
  });
  worker.on('completed', (job) => {
    logger.info({ jobId: job.id, queue: worker.name }, 'Queue job completed');
  });
});
