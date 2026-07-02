import './setup';

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { db, client } from '../src/db/index';
import { redis } from '../src/config/redis';
import { users, categories, events, tickets, reviews, favorites, follows, supportTickets, reports, organizerApplications } from '../src/db/schema';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkeychangeinproduction';

// Helper to generate real JWT tokens mapping to inserted test users
function getMockToken(userId: string, email: string, role: 'user' | 'organizer' | 'admin' = 'user') {
  return jwt.sign(
    {
      id: userId,
      email,
      role,
      status: 'active',
    },
    JWT_SECRET
  );
}

describe('Real API Integration Tests', () => {
  let regularUserId: string;
  let organizerId: string;
  let adminId: string;

  let regularUserToken: string;
  let organizerToken: string;
  let adminToken: string;

  let eventId: string;
  let categoryId = 'tech-science';

  beforeAll(async () => {
    // Truncate/Clean tables for a clean slate
    try {
      await db.delete(tickets);
      await db.delete(reviews);
      await db.delete(favorites);
      await db.delete(follows);
      await db.delete(supportTickets);
      await db.delete(reports);
      await db.delete(organizerApplications);
      await db.delete(events);
      await db.delete(categories);
      await db.delete(users);
    } catch (e) {
      console.warn('Database cleanup failed, tables might not exist yet:', e);
    }

    // Pre-insert test users using direct DB operations
    const passwordHash = await bcrypt.hash('Password123!', 10);

    // Regular attendee
    const [regUser] = await db.insert(users).values({
      name: 'Regular User',
      email: 'regular@email.com',
      passwordHash,
      role: 'user',
      city: 'New York',
    }).returning();
    regularUserId = regUser.id;
    regularUserToken = getMockToken(regUser.id, regUser.email, 'user');

    // Organizer
    const [orgUser] = await db.insert(users).values({
      name: 'Event Organizer',
      email: 'organizer@email.com',
      passwordHash,
      role: 'organizer',
      city: 'Boston',
    }).returning();
    organizerId = orgUser.id;
    organizerToken = getMockToken(orgUser.id, orgUser.email, 'organizer');

    // Admin
    const [admUser] = await db.insert(users).values({
      name: 'System Admin',
      email: 'admin@email.com',
      passwordHash,
      role: 'admin',
      city: 'Seattle',
    }).returning();
    adminId = admUser.id;
    adminToken = getMockToken(admUser.id, admUser.email, 'admin');

    // Pre-insert category
    await db.insert(categories).values({
      id: categoryId,
      name: 'Tech & Science',
      icon: 'laptop-code',
    });
  });

  afterAll(async () => {
    // Gracefully terminate connections
    try {
      await client.end();
      await redis.quit();
    } catch (e) {
      console.error('Error during test cleanup:', e);
    }
  });

  // 1. Auth Endpoint Tests
  describe('POST /auth/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Jane Doe',
          email: 'jane@email.com',
          password: 'Password123!',
          city: 'San Francisco',
          interests: ['Tech', 'Design'],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('jane@email.com');
    });

    it('should fail registering a duplicate email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Duplicate',
          email: 'regular@email.com',
          password: 'Password123!',
          city: 'New York',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'regular@email.com',
          password: 'Password123!',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
    });
  });

  // 2. Categories Tests
  describe('GET /categories', () => {
    it('should return categories list with event count', async () => {
      const res = await request(app)
        .get('/api/v1/categories')
        .set('Authorization', `Bearer ${regularUserToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.some((c: any) => c.id === categoryId)).toBe(true);
    });
  });

  // 3. Events Module Tests
  describe('Events CRUD Operations', () => {
    it('should allow organizer to create an event listing in pending status', async () => {
      const res = await request(app)
        .post('/api/v1/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Silicon Valley AI Summit',
          description: 'Deep dive into generative AI and agentic workflows.',
          categoryId: categoryId,
          priceInCents: 5000,
          date: new Date(Date.now() + 86400000 * 5).toISOString(), // 5 days from now
          timeSlot: '9:00 AM - 5:00 PM',
          location: 'San Jose Convention Center',
          seatsLeft: 200,
          image: 'https://cloudinary.com/event-ai.jpg',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('pending');
      eventId = res.body.data.id;
    });

    it('should allow admin to approve a pending event', async () => {
      const res = await request(app)
        .patch(`/api/v1/events/${eventId}/moderation`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'approved',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('approved');
    });

    it('should allow querying events with filters', async () => {
      const res = await request(app)
        .get('/api/v1/events')
        .set('Authorization', `Bearer ${regularUserToken}`)
        .query({ q: 'Silicon Valley', category: categoryId });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.some((e: any) => e.id === eventId)).toBe(true);
    });
  });

  // 4. Tickets Module Tests
  describe('Tickets RSVPs', () => {
    it('should allow attendee to book a ticket', async () => {
      const res = await request(app)
        .post('/api/v1/tickets')
        .set('Authorization', `Bearer ${regularUserToken}`)
        .send({
          eventId,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('active');
    });
  });

  // 5. Admin Panel Stats
  describe('GET /admin/stats', () => {
    it('should allow admin to fetch stats', async () => {
      const res = await request(app)
        .get('/api/v1/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('totalUsers');
    });
  });
});
