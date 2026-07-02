# Evently Backend System: Scalable Architecture & Requirements Specification

This document details the software architecture, database design, API guidelines, security protocols, and operational workflows for the scalable backend system supporting the **Evently** mobile application.

---

## 1. Architectural Overview

To ensure high availability, horizontal scalability, and ease of maintenance, the backend is designed around a **layered, domain-driven architecture** (Controller-Service-Repository pattern).

```mermaid
graph TD
    Client[Mobile App / Web Client] -->|HTTPS Requests| LB[Load Balancer]
    LB -->|Routing| AppInstances[Express App Cluster]
    
    subgraph Express Application Layer
        AppInstances -->|Auth / Validation| Middleware[Security & Auth Middleware]
        Middleware -->|Route Matching| Controllers[Controllers]
        Controllers -->|Business Logic| Services[Services]
        Services -->|Data Access| Drizzle[Drizzle ORM]
    end

    subgraph Data & Caching Layer
        Drizzle -->|Read/Write Queries| Postgres[(PostgreSQL Primary)]
        Drizzle -.->|Read Replicas| PostgresReplica[(PostgreSQL Replica)]
        Services -->|Rate Limits / Session Cache| Redis[(Redis Cache)]
        Services -->|Enqueue Jobs| BullMQ[BullMQ Job Queue]
        BullMQ -->|Process Async Jobs| Worker[Background Workers]
    end

    subgraph External Services
        Services -->|Media Storage| Cloudinary[Cloudinary CDN]
    end
```

### Core Technologies
*   **Runtime**: Node.js with TypeScript
*   **Framework**: Express.js
*   **Database ORM**: Drizzle ORM (PostgreSQL driver `postgres-js`)
*   **Primary Database**: PostgreSQL
*   **Caching & Queue**: Redis (via `ioredis` and `BullMQ`)
*   **Validation**: Zod
*   **Logging**: Pino

---

## 2. Directory Structure

The repository follows a clean, modular structure organized by domain feature:

```text
evently-backend/
├── .github/workflows/       # CI/CD pipelines
├── docker/                  # Dockerfiles and compose files
├── drizzle/                 # Auto-generated SQL migration files
├── src/
│   ├── config/              # App config, env validation, third-party clients (Cloudinary, Redis)
│   ├── db/                  # Database connection, transaction management, migration script
│   │   ├── schema/          # Split Drizzle schema declarations by entity
│   │   └── index.ts
│   ├── errors/              # Centralized custom error classes and HTTP-status mapping
│   ├── middleware/          # Security, authentication, error-handling, validation runners
│   ├── modules/             # Domain modules (auth, users, events, tickets, notifications)
│   │   ├── auth/
│   │   ├── users/
│   │   ├── events/
│   │   ├── tickets/
│   │   └── notifications/
│   ├── queue/               # BullMQ configuration, jobs, and worker registration
│   ├── utils/               # Pagination, sorting, database filter helpers, custom logger
│   ├── app.ts               # Express configuration, rate limiters, global middleware
│   └── server.ts            # Entrypoint (graceful shutdowns, server listener)
├── tests/                   # Integration and unit tests (Vitest + Supertest)
├── drizzle.config.ts        # Drizzle kit configuration file
├── eslint.config.js         # ESLint configuration
├── prettier.config.js       # Prettier formatting configuration
├── package.json
└── tsconfig.json
```

---

## 3. Database Schema Design (Drizzle ORM)

Below is the database schema defined using Drizzle ORM syntax. It models the core Evently application structures: **Users, Categories, Events, Tickets, Reviews, and Notifications**.

```typescript
import { pgTable, uuid, text, integer, doublePrecision, timestamp, boolean, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const roleEnum = pgEnum('user_role', ['user', 'organizer', 'admin']);
export const userStatusEnum = pgEnum('user_status', ['active', 'suspended']);
export const eventStatusEnum = pgEnum('event_status', ['pending', 'approved', 'rejected', 'cancelled']);
export const ticketStatusEnum = pgEnum('ticket_status', ['active', 'used', 'cancelled', 'waitlisted']);
export const notificationTypeEnum = pgEnum('notification_type', ['alert', 'confirm', 'location', 'friend', 'update', 'cancel']);
export const payoutStatusEnum = pgEnum('payout_status', ['pending', 'processed', 'rejected']);
export const reportTypeEnum = pgEnum('report_type', ['event', 'review']);
export const reportStatusEnum = pgEnum('report_status', ['pending', 'resolved', 'dismissed']);
export const applicationStatusEnum = pgEnum('application_status', ['pending', 'approved', 'rejected']);

// 1. Users Table
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: roleEnum('role').default('user').notNull(),
  status: userStatusEnum('status').default('active').notNull(),
  avatar: text('avatar'),
  bio: text('bio'),
  city: text('city').notNull(),
  interests: text('interests').array(), // Represented as PostgreSQL Text Array
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 2. Categories Table
export const categories = pgTable('categories', {
  id: text('id').primaryKey(), // e.g., 'music', 'tech'
  name: text('name').notNull().unique(),
  icon: text('icon').notNull(), // Vector icon name / class
});

// 3. Events Table
export const events = pgTable('events', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  categoryId: text('category_id').references(() => categories.id).notNull(),
  priceInCents: integer('price_in_cents').default(0).notNull(), // Zero means free
  date: timestamp('date', { mode: 'string' }).notNull(),
  timeSlot: text('time_slot').notNull(), // e.g., "8:00 PM - 2:00 AM"
  location: text('location').notNull(),
  coordinates: text('coordinates'), // Geolocation format "lat,lng" for search
  attendeesCount: integer('attendees_count').default(0).notNull(),
  seatsLeft: integer('seats_left'),
  organizerId: uuid('organizer_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  image: text('image').notNull(), // Image URL hosted on Cloudinary
  rating: doublePrecision('rating').default(0.0),
  reviewsCount: integer('reviews_count').default(0).notNull(),
  status: eventStatusEnum('status').default('pending').notNull(),
  isPublic: boolean('is_public').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 4. Tickets Table
export const tickets = pgTable('tickets', {
  id: uuid('id').defaultRandom().primaryKey(),
  ticketNumber: text('ticket_number').notNull().unique(), // Unique QR-code string identifier
  eventId: uuid('event_id').references(() => events.id, { onDelete: 'cascade' }).notNull(),
  attendeeId: uuid('attendee_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  status: ticketStatusEnum('status').default('active').notNull(),
  purchasedAt: timestamp('purchased_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 5. Reviews Table
export const reviews = pgTable('reviews', {
  id: uuid('id').defaultRandom().primaryKey(),
  eventId: uuid('event_id').references(() => events.id, { onDelete: 'cascade' }).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  rating: integer('rating').notNull(), // 1 to 5 stars
  comment: text('comment').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 6. Notifications Table
export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipientId: uuid('recipient_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: notificationTypeEnum('type').notNull(),
  unread: boolean('unread').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 7. Favorites Table (Saved Events)
export const favorites = pgTable('favorites', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  eventId: uuid('event_id').references(() => events.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 8. Follows Table (Organizer Followers)
export const follows = pgTable('follows', {
  id: uuid('id').defaultRandom().primaryKey(),
  followerId: uuid('follower_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  followedId: uuid('followed_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 9. Audit Logs Table
export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  action: text('action').notNull(),
  details: text('details').notNull(),
  adminId: uuid('admin_id').references(() => users.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 10. Payout Requests Table
export const payoutRequests = pgTable('payout_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  organizerId: uuid('organizer_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  amountInCents: integer('amount_in_cents').notNull(),
  status: payoutStatusEnum('status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 11. Support Tickets Table
export const supportTickets = pgTable('support_tickets', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  resolved: boolean('resolved').default(false).notNull(),
  reply: text('reply'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 12. Reports Table (Flagged Content Moderation)
export const reports = pgTable('reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: reportTypeEnum('type').notNull(),
  targetId: uuid('target_id').notNull(), // Polymorphic reference depending on type (Event or Review ID)
  reason: text('reason').notNull(),
  reportedById: uuid('reported_by_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  status: reportStatusEnum('status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 13. Organizer Applications Table
export const organizerApplications = pgTable('organizer_applications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  businessName: text('business_name').notNull(),
  documentUrl: text('document_url').notNull(),
  status: applicationStatusEnum('status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 14. System Settings Table
export const systemSettings = pgTable('system_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Drizzle Relationships Config
export const usersRelations = relations(users, ({ many }) => ({
  organizedEvents: many(events),
  tickets: many(tickets),
  reviews: many(reviews),
  notifications: many(notifications),
  favorites: many(favorites),
  followers: many(follows, { relationName: 'followedRelation' }),
  following: many(follows, { relationName: 'followerRelation' }),
  payoutRequests: many(payoutRequests),
  supportTickets: many(supportTickets),
  reportsSubmitted: many(reports),
  organizerApplications: many(organizerApplications),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  organizer: one(users, { fields: [events.organizerId], references: [users.id] }),
  category: one(categories, { fields: [events.categoryId], references: [categories.id] }),
  tickets: many(tickets),
  reviews: many(reviews),
  favoritedBy: many(favorites),
}));

export const ticketsRelations = relations(tickets, ({ one }) => ({
  event: one(events, { fields: [tickets.eventId], references: [events.id] }),
  attendee: one(users, { fields: [tickets.attendeeId], references: [users.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  event: one(events, { fields: [reviews.eventId], references: [events.id] }),
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, { fields: [favorites.userId], references: [users.id] }),
  event: one(events, { fields: [favorites.eventId], references: [events.id] }),
}));

export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, { fields: [follows.followerId], references: [users.id], relationName: 'followerRelation' }),
  followed: one(users, { fields: [follows.followedId], references: [users.id], relationName: 'followedRelation' }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  admin: one(users, { fields: [auditLogs.adminId], references: [users.id] }),
}));

export const payoutRequestsRelations = relations(payoutRequests, ({ one }) => ({
  organizer: one(users, { fields: [payoutRequests.organizerId], references: [users.id] }),
}));

export const supportTicketsRelations = relations(supportTickets, ({ one }) => ({
  user: one(users, { fields: [supportTickets.userId], references: [users.id] }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  reportedBy: one(users, { fields: [reports.reportedById], references: [users.id] }),
}));

export const organizerApplicationsRelations = relations(organizerApplications, ({ one }) => ({
  user: one(users, { fields: [organizerApplications.userId], references: [users.id] }),
}));
```

---

## 4. API Query Utilities (Search, Pagination, Sorting, Filtering)

To ensure the client can query lists in a standardized, high-performance manner, the backend provides general controllers with the following query features:

### 4.1 Pagination Strategies
The API supports two pagination schemas based on the endpoint use cases:
1.  **Offset-Based Pagination** (Best for Admin Panels, Tables where page jumping is required):
    *   Parameters: `page` (default: 1), `limit` (default: 10, max: 100).
2.  **Cursor-Based Pagination** (Mandatory for mobile infinite scroll streams like Events list to prevent duplicated items when new data is inserted):
    *   Parameters: `cursor` (usually encoded base64 containing the sorting column value + ID), `limit` (default: 15).

### 4.2 Filtering & Advanced Search
*   **Search**: Fully text-indexed search parameter `q` (e.g., matching event titles and descriptions using PostgreSQL `tsvector`).
*   **Filters**: Flexible key-value filtering parsed directly into schema comparisons:
    *   `category`: String list (comma separated).
    *   `priceMin` / `priceMax`: Numeric range query.
    *   `startDate` / `endDate`: ISO 8601 date filters.
    *   `location`: Radial distance query `latitude,longitude,radius_in_km`.

### 4.3 Sorting
*   Parameter: `sort` (format: `field:direction`, e.g., `date:asc`, `priceInCents:desc`).
*   Multiple sorts can be separated by commas: `sort=date:asc,priceInCents:desc`.

### Standardized Query Response Structure
```json
{
  "success": true,
  "data": [
    {
      "id": "neon-nights",
      "title": "Neon Nights Music Festival",
      "price": 0,
      "date": "2026-06-14T20:00:00.000Z"
    }
  ],
  "meta": {
    "pagination": {
      "type": "cursor",
      "limit": 10,
      "nextCursor": "eyIkd2hlcmUiOnsiY3JlYXRlZEF0IjoiMjAyNi0wNi0xNFQyMDowMDowMC4wMDBaIiwiaWQiOiJuZW9uLW5pZ2h0cyJ9fQ==",
      "hasNextPage": true
    }
  }
}
```

---

## 5. Security Protocol & Request Validation

Maintaining a resilient attack surface is critical. The API applies global middleware configurations and strict schema validation:

*   **Helmet**: Secures response HTTP headers (XSS protections, clickjacking mitigation, MIME sniffing block, and Referrer Policies).
*   **CORS**: Strict configuration mapping allowed origins, headers (`Authorization`, `Content-Type`), and caching pre-flight options (`maxAge`).
*   **Express Rate Limit**: Implements rate limiters per route path stored inside Redis:
    *   `Global`: 100 requests per minute.
    *   `Authentication (/auth/*)`: 10 requests per 15 minutes (protecting registration/login from dictionary attacks).
*   **HPP (HTTP Parameter Pollution)**: Sanitizes query params to prevent duplicate parameters array injections.
*   **Zod Validation Middleware**: Incoming request payloads (`body`, `query`, `params`) are checked against strict Zod definitions before hitting the controller.

### Schema Validation Helper
```typescript
import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { BadRequestError } from '../errors/custom-errors';

export const validateRequest = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      req.body = parsed.body;
      req.query = parsed.query;
      req.params = parsed.params;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.errors.map(err => ({
          field: err.path.slice(1).join('.'),
          message: err.message,
        }));
        return next(new BadRequestError('Validation failed', details));
      }
      next(error);
    }
  };
};
```

---

## 6. Centralized Error Handling

All runtime exceptions, schema mismatches, and authorization issues are processed through a centralized Express error middleware.

### 6.1 Custom Error Base Structure
Every custom error class inherits from a base `AppError`, ensuring the response structure remains identical across all endpoints.

```typescript
import { StatusCodes } from 'http-status-codes';

export abstract class AppError extends Error {
  abstract readonly statusCode: number;
  abstract readonly errorCode: string;
  readonly details?: any;

  constructor(message: string, details?: any) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.details = details;
  }
}

export class UnauthorizedError extends AppError {
  readonly statusCode = StatusCodes.UNAUTHORIZED;
  readonly errorCode = 'UNAUTHORIZED';
}

export class ForbiddenError extends AppError {
  readonly statusCode = StatusCodes.FORBIDDEN;
  readonly errorCode = 'FORBIDDEN';
}

export class NotFoundError extends AppError {
  readonly statusCode = StatusCodes.NOT_FOUND;
  readonly errorCode = 'NOT_FOUND';
}

export class BadRequestError extends AppError {
  readonly statusCode = StatusCodes.BAD_REQUEST;
  readonly errorCode = 'BAD_REQUEST';
}
```

### 6.2 Global Error Middleware
```typescript
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/app-error';
import { StatusCodes } from 'http-status-codes';
import logger from '../utils/logger';

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? err.statusCode : StatusCodes.INTERNAL_SERVER_ERROR;
  const errorCode = isAppError ? err.errorCode : 'INTERNAL_SERVER_ERROR';
  const message = isAppError ? err.message : 'An unexpected error occurred';
  const details = isAppError ? err.details : undefined;

  // Log full error stack in development, log minimal in production using Pino
  logger.error({
    msg: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  return res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message,
      ...(details && { details }),
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
};
```

---

## 7. Performance: Caching & Background Queues

To achieve scales exceeding 10k concurrent clients, heavy work is offloaded asynchronously or cached close to the application.

### 7.1 Redis Caching Layer
*   **Target Content**: Popular Category aggregations, upcoming events dashboard list, and static event profiles.
*   **Caching Strategy**: Read-Through/Cache-Aside caching model.
    *   *Set cache on fetch:* Query Redis. If miss -> Query DB -> Set Redis with `TTL` (e.g., 3600 seconds).
    *   *Invalidation on update:* When an Event is modified or deleted, invalidate related event detail keys and listings: `redis.del('events:list', 'events:detail:' + eventId)`.

### 7.2 Async Processing with BullMQ
BullMQ handles distributed asynchronous processes. A dedicated worker pool processes tasks separated from API request threads.

*   **Email Dispatch**: Dispatching booking receipts and verification templates.
*   **Ticket Generation**: Generating secure QR codes and ticket payloads.
*   **Notification Broadcasts**: Distributing alert pushes to event subscribers.
*   **Metrics Pipeline**: Periodically shipping metrics to analytical backends.

```typescript
import { Queue, Worker, Job } from 'bullmq';
import { redisConfig } from '../config/redis';

export const notificationQueue = new Queue('NotificationQueue', {
  connection: redisConfig,
});

// Background Job Worker
const worker = new Worker('NotificationQueue', async (job: Job) => {
  const { eventId, userId, message } = job.data;
  // Trigger external push notification or email API
  console.log(`Sending notification to User ${userId} about Event ${eventId}`);
}, { connection: redisConfig });
```

---

## 8. File Upload Pipeline (Cloudinary Integration)

Rather than consuming node server disk or network bandwidth buffering heavy image bytes, the backend implements **Direct Client Uploads via Presigned Signatures** or **Buffered Stream Uploads**.

### Upload Flow: Presigned Signature (Recommended for High Scale)
```mermaid
sequenceDiagram
    Client->>Backend: Request signed upload payload (e.g. POST /media/signed-url)
    Backend->>Cloudinary API: Request signed secure parameters
    Cloudinary API-->>Backend: Signature & Timestamp
    Backend-->>Client: Returns signature, timestamp, and Cloudinary URL
    Client->>Cloudinary: Direct file upload (multipart form with signature)
    Cloudinary-->>Client: returns secure_url and public_id
    Client->>Backend: Submit Event Creation payload including public_id & secure_url
```

---

## 9. Observability & Health Checks

### 9.1 Health Check `/health`
An unauthenticated endpoint exposing the immediate operational status of core dependencies.

```json
{
  "status": "healthy",
  "uptime": "8432.5s",
  "timestamp": "2026-07-02T09:15:00.000Z",
  "services": {
    "database": "connected",
    "redis": "connected",
    "bullmq": "active"
  }
}
```

### 9.2 Prometheus Metrics
The system integrates `express-prom-bundle` to expose `/metrics` for scraper agents like Prometheus:
*   **Http Metrics**: Request count by path/method/status and request durations bucket histogram.
*   **DB Metrics**: Active pool connection count, transaction delay times.
*   **BullMQ Metrics**: Queue waiting job totals, active job totals, and failure counts.

---

## 10. Verification & Test Plan

Testing guarantees contract compliance between front-end models and back-end logic.

### 10.1 Testing Stack
*   **Runner**: Vitest
*   **HTTP Client**: Supertest (for integration/end-to-end API testing)
*   **Isolation**: Testcontainers-node (spawns containerized Postgres & Redis automatically during test suites run)

### 10.2 Example Endpoint Integration Test
```typescript
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('GET /events', () => {
  it('should return 200 and paginated event list', async () => {
    const res = await request(app)
      .get('/api/v1/events')
      .query({ limit: 10, page: 1 })
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body).toHaveProperty('success', true);
    expect(res.body.data).toBeInstanceOf(Array);
    expect(res.body.meta.pagination).toBeDefined();
  });
});
```

---

## 11. Infrastructure & CI/CD Config

### 11.1 Docker Configuration
A multi-stage build containerizes the TypeScript application into a minimal production image.

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Runner
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

### 11.2 CI/CD GitHub Actions Pipeline
The pipeline runs unit and integration tests, enforces style guidelines, and handles build steps on repository changes.

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  validate-and-test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Run Linters & Formatter Check
        run: |
          npm run lint
          npm run format:check

      - name: Spin up Test Environment (Postgres & Redis)
        run: docker compose -f docker-compose.test.yml up -d

      - name: Execute Tests
        run: npm run test:ci
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/evently_test
          REDIS_URL: redis://localhost:6379

      - name: Build Code
        run: npm run build
```

---

## 12. REST API Endpoints Reference

All endpoints are prefixed with `/api/v1`.

### 12.1 Authentication & User Profiles
*   `POST /auth/register`
    *   **Auth**: None
    *   **Description**: Register a new attendee or organizer.
    *   **Request Body**:
        ```json
        {
          "name": "Alex Johnson",
          "email": "alex@email.com",
          "password": "Password123!",
          "city": "New York City",
          "interests": ["Music", "Tech"]
        }
        ```
*   `POST /auth/login`
    *   **Auth**: None
    *   **Description**: Authenticate credentials and retrieve a session JWT token.
    *   **Request Body**:
        ```json
        {
          "email": "alex@email.com",
          "password": "Password123!"
        }
        ```
*   `POST /auth/logout`
    *   **Auth**: Bearer Token
    *   **Description**: Invalidate the active JWT in the Redis token blacklist.
*   `GET /users/profile`
    *   **Auth**: Bearer Token
    *   **Description**: Get active user's profile statistics, info, and interests.
*   `PUT /users/profile`
    *   **Auth**: Bearer Token
    *   **Description**: Update active user's details (avatar, bio, city, interests).

### 12.2 Social: Favorites & Follows
*   `POST /events/:id/favorite`
    *   **Auth**: Bearer Token (Attendee)
    *   **Description**: Save an event to the user's favorites list.
*   `DELETE /events/:id/favorite`
    *   **Auth**: Bearer Token (Attendee)
    *   **Description**: Remove an event from the user's favorites list.
*   `GET /events/saved`
    *   **Auth**: Bearer Token (Attendee)
    *   **Description**: List user's saved/favorite events.
*   `POST /users/:id/follow`
    *   **Auth**: Bearer Token (Attendee)
    *   **Description**: Follow an organizer.
*   `DELETE /users/:id/follow`
    *   **Auth**: Bearer Token (Attendee)
    *   **Description**: Unfollow an organizer.

### 12.3 Organizer Registration & Verification
*   `POST /organizer-applications`
    *   **Auth**: Bearer Token (Attendee)
    *   **Description**: Submit details and business verification PDF documents to apply as an organizer.
    *   **Request Body**:
        ```json
        {
          "businessName": "Sofia Rivera Events",
          "documentUrl": "https://cloudinary.com/.../Business_License.pdf"
        }
        ```
*   `GET /admin/organizer-applications`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: List pending organizer verification applications.
*   `PATCH /admin/organizer-applications/:id`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: Approve or reject an organizer application.
    *   **Request Body**:
        ```json
        {
          "status": "approved" // or "rejected"
        }
        ```

### 12.4 Category Management
*   `GET /categories`
    *   **Auth**: Bearer Token
    *   **Description**: Retrieve all category tags along with their event counts.
*   `POST /categories`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: Create a new event category and specify its vector icon.
    *   **Request Body**:
        ```json
        {
          "name": "Food & Drink",
          "icon": "food-fork-drink"
        }
        ```
*   `DELETE /categories/:id`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: Delete an event category.

### 12.5 Event Management
*   `GET /events`
    *   **Auth**: Bearer Token
    *   **Description**: Search and list approved events using filters, sorting, and cursor-based pagination.
    *   **Query Params**: `q`, `category`, `priceMin`, `priceMax`, `startDate`, `endDate`, `location`, `sort`, `cursor`, `limit`.
*   `GET /events/:id`
    *   **Auth**: Bearer Token
    *   **Description**: Retrieve detailed event profiles, attendee counts, reviews list, and organizer metadata.
*   `POST /events`
    *   **Auth**: Bearer Token (Organizer Only)
    *   **Description**: Create a new event listing (starts in 'pending' status).
    *   **Request Body**:
        ```json
        {
          "title": "Brooklyn Jazz Night",
          "description": "Live jazz under the stars...",
          "categoryId": "music",
          "priceInCents": 1800,
          "date": "2026-06-13T19:00:00.000Z",
          "timeSlot": "7:00 PM - 11:00 PM",
          "location": "Rooftop 230, Midtown",
          "coordinates": "40.7589,-73.9851",
          "seatsLeft": 100,
          "image": "https://cloudinary.com/.../jazz.jpg",
          "isPublic": true
        }
        ```
*   `PUT /events/:id`
    *   **Auth**: Bearer Token (Organizer/Admin)
    *   **Description**: Update event details. Invalidates active Redis cache profiles.
*   `DELETE /events/:id`
    *   **Auth**: Bearer Token (Organizer/Admin)
    *   **Description**: Cancel/Delete an event. Notifies all booked ticket holders asynchronously.
*   `GET /admin/events/pending`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: List events awaiting moderation.
*   `PATCH /admin/events/:id/moderation`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: Approve or reject a pending event.
    *   **Request Body**:
        ```json
        {
          "status": "approved" // or "rejected"
        }
        ```

### 12.6 Tickets & Check-In
*   `POST /tickets`
    *   **Auth**: Bearer Token (Attendee Only)
    *   **Description**: RSVP/Book a ticket for an event. Triggers ticket QR code generation and email receipt dispatch via BullMQ.
    *   **Request Body**:
        ```json
        {
          "eventId": "neon-nights"
        }
        ```
*   `GET /tickets`
    *   **Auth**: Bearer Token
    *   **Description**: List user's tickets filtered by status (`active`, `used`, `cancelled`).
*   `POST /tickets/verify`
    *   **Auth**: Bearer Token (Organizer Only)
    *   **Description**: Validate an attendee's QR ticket code and mark it as `used` (Checked In).
    *   **Request Body**:
        ```json
        {
          "ticketNumber": "#TK-00421"
        }
        ```
*   `GET /events/:id/attendees`
    *   **Auth**: Bearer Token (Organizer Only)
    *   **Description**: Get a guest list of registered attendees for a specific event.
*   `POST /events/:id/broadcast`
    *   **Auth**: Bearer Token (Organizer Only)
    *   **Description**: Broadcast updates (email notifications) to all registered attendees for a specific event.
    *   **Request Body**:
        ```json
        {
          "subject": "Event Location Changed",
          "message": "We have moved to Room 302..."
        }
        ```

### 12.7 Reviews & Moderation Reports
*   `POST /events/:id/reviews`
    *   **Auth**: Bearer Token (Attendee Only)
    *   **Description**: Add a review and star rating to an event. Recalculates average event rating asynchronously.
    *   **Request Body**:
        ```json
        {
          "rating": 5,
          "comment": "Superb atmosphere!"
        }
        ```
*   `POST /reports`
    *   **Auth**: Bearer Token
    *   **Description**: Flag an event or a review for inappropriate content.
    *   **Request Body**:
        ```json
        {
          "type": "event", // or "review"
          "targetId": "neon-nights",
          "reason": "Spam links and advertising"
        }
        ```
*   `GET /admin/reports`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: List reported content items.
*   `PATCH /admin/reports/:id`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: Resolve a moderation report by dismissing or deleting the target content.
    *   **Request Body**:
        ```json
        {
          "status": "resolved" // or "dismissed"
        }
        ```

### 12.8 Payouts & Commission Settings
*   `GET /payouts`
    *   **Auth**: Bearer Token (Organizer/Admin)
    *   **Description**: List payout requests. For organizers, returns their own payouts. For admins, lists all pending/completed transfers.
*   `POST /payouts`
    *   **Auth**: Bearer Token (Organizer Only)
    *   **Description**: Request a payout of earnings to bank account.
    *   **Request Body**:
        ```json
        {
          "amountInCents": 45000
        }
        ```
*   `PATCH /admin/payouts/:id`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: Mark a bank payout request as processed.
*   `GET /admin/settings/commission`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: Retrieve the current platform commission fee percentage.
*   `PATCH /admin/settings/commission`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: Adjust the global commission fee percentage rate.
    *   **Request Body**:
        ```json
        {
          "commissionRate": 10
        }
        ```

### 12.9 Support Tickets
*   `POST /support-tickets`
    *   **Auth**: Bearer Token
    *   **Description**: Open a customer support issue ticket.
    *   **Request Body**:
        ```json
        {
          "subject": "Double charged on ticket booking",
          "message": "I was charged twice on my card..."
        }
        ```
*   `GET /support-tickets`
    *   **Auth**: Bearer Token (Admin/User)
    *   **Description**: Get active support tickets (filtered by user if attendee/organizer; all tickets if admin).
*   `POST /admin/support-tickets/:id/reply`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: Reply to an open support ticket and mark it as resolved.
    *   **Request Body**:
        ```json
        {
          "reply": "We have reversed the duplicate transaction. The funds should show in 3-5 business days."
        }
        ```

### 12.10 Admin & Operations
*   `GET /admin/stats`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: Retrieve global dashboard analytics (Total Users, Active Organizers, Events Created, Revenue Growth, Popular Categories percentages).
*   `GET /organizer/stats`
    *   **Auth**: Bearer Token (Organizer Only)
    *   **Description**: Retrieve organizer metrics (Total Events, Registrations, Views count, Revenue earnings, Recent registrations).
*   `GET /admin/audit-logs`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: View security, role updates, and system moderation activity logs.
*   `POST /admin/notifications/broadcast`
    *   **Auth**: Bearer Token (Admin Only)
    *   **Description**: Broadcast system-wide push notifications to all users, attendees only, or organizers only.
    *   **Request Body**:
        ```json
        {
          "targetRole": "All", // "Attendee" or "Organizer"
          "title": "System Update scheduled",
          "message": "We will have a brief system outage on Sunday at 2 AM EST."
        }
        ```

```
