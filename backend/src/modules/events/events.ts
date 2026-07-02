import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db';
import { events, users, reviews, tickets } from '../../db/schema';
import { eq, and, or, gte, lte, like, sql, desc, asc } from 'drizzle-orm';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validation';
import { redis } from '../../config/redis';
import { notificationQueue } from '../../queue';
import { BadRequestError, NotFoundError, ForbiddenError } from '../../errors/custom-errors';
import logger from '../../utils/logger';

const router = Router();

const createEventSchema = z.object({
  body: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    categoryId: z.string().min(1),
    priceInCents: z.number().int().nonnegative(),
    date: z.string().datetime(),
    timeSlot: z.string().min(1),
    location: z.string().min(1),
    coordinates: z.string().optional(),
    seatsLeft: z.number().int().positive().optional(),
    image: z.string().url(),
    isPublic: z.boolean().optional(),
  }),
});

const updateEventSchema = z.object({
  body: createEventSchema.shape.body.partial(),
});

const moderationSchema = z.object({
  body: z.object({
    status: z.enum(['approved', 'rejected']),
  }),
});

// Haversine distance helper
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// 1. GET /events
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const {
      q,
      category,
      priceMin,
      priceMax,
      startDate,
      endDate,
      location,
      sort,
      cursor,
      limit = '15',
    } = req.query as Record<string, string>;

    const limitNum = Math.min(parseInt(limit, 10) || 15, 100);

    // Try checking Redis cache for the main events list if no custom search/filters are applied
    const isStaticQuery = !q && !category && !priceMin && !priceMax && !startDate && !endDate && !location && !cursor;
    if (isStaticQuery) {
      const cached = await redis.get('events:list');
      if (cached) {
        return res.json(JSON.parse(cached));
      }
    }

    // Build conditions
    const conditions = [eq(events.status, 'approved'), eq(events.isPublic, true)];

    if (q) {
      conditions.push(
        or(
          like(events.title, `%${q}%`),
          like(events.description, `%${q}%`)
        ) as any
      );
    }

    if (category) {
      const catList = category.split(',');
      conditions.push(sql`${events.categoryId} IN ${catList}` as any);
    }

    if (priceMin) {
      conditions.push(gte(events.priceInCents, parseInt(priceMin, 10)));
    }
    if (priceMax) {
      conditions.push(lte(events.priceInCents, parseInt(priceMax, 10)));
    }

    if (startDate) {
      conditions.push(gte(events.date, startDate));
    }
    if (endDate) {
      conditions.push(lte(events.date, endDate));
    }

    // Handling cursor
    let offset = 0;
    if (cursor) {
      try {
        const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
        const cursorData = JSON.parse(decoded);
        if (cursorData.offset) {
          offset = cursorData.offset;
        }
      } catch (e) {
        logger.error('Failed to parse cursor');
      }
    }

    // Sorting
    let orderByField = desc(events.createdAt);
    if (sort) {
      const [field, direction] = sort.split(':');
      if (field === 'date') {
        orderByField = direction === 'desc' ? desc(events.date) : asc(events.date);
      } else if (field === 'priceInCents') {
        orderByField = direction === 'desc' ? desc(events.priceInCents) : asc(events.priceInCents);
      }
    }

    let allEvents = await db.query.events.findMany({
      where: and(...conditions),
      orderBy: [orderByField],
      limit: limitNum + 1,
      offset: offset,
      with: {
        category: true,
        organizer: {
          columns: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    // Radial distance filtering in memory if specified
    if (location) {
      const [latStr, lngStr, radiusStr] = location.split(',');
      const searchLat = parseFloat(latStr);
      const searchLng = parseFloat(lngStr);
      const radius = parseFloat(radiusStr);

      if (!isNaN(searchLat) && !isNaN(searchLng) && !isNaN(radius)) {
        allEvents = allEvents.filter((evt) => {
          if (!evt.coordinates) return false;
          const [eLat, eLng] = evt.coordinates.split(',').map(parseFloat);
          if (isNaN(eLat) || isNaN(eLng)) return false;
          return getDistance(searchLat, searchLng, eLat, eLng) <= radius;
        });
      }
    }

    const hasNextPage = allEvents.length > limitNum;
    if (hasNextPage) {
      allEvents.pop();
    }

    const nextCursor = hasNextPage
      ? Buffer.from(JSON.stringify({ offset: offset + limitNum })).toString('base64')
      : null;

    const responsePayload = {
      success: true,
      data: allEvents,
      meta: {
        pagination: {
          type: 'cursor',
          limit: limitNum,
          nextCursor,
          hasNextPage,
        },
      },
    };

    if (isStaticQuery) {
      await redis.set('events:list', JSON.stringify(responsePayload), 'EX', 3600);
    }

    res.json(responsePayload);
  } catch (error) {
    next(error);
  }
});

// 2. GET /admin/events/pending
router.get('/admin/pending', authenticateToken, requireRoles(['admin']), async (req, res, next) => {
  try {
    const list = await db.query.events.findMany({
      where: eq(events.status, 'pending'),
      with: {
        category: true,
        organizer: true,
      },
    });
    res.json({
      success: true,
      data: list,
    });
  } catch (error) {
    next(error);
  }
});

// 3. GET /events/:id
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const cacheKey = `events:detail:${eventId}`;

    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const event = await db.query.events.findFirst({
      where: eq(events.id, eventId),
      with: {
        category: true,
        organizer: {
          columns: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            bio: true,
          },
        },
        reviews: {
          with: {
            user: {
              columns: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    const responsePayload = {
      success: true,
      data: event,
    };

    await redis.set(cacheKey, JSON.stringify(responsePayload), 'EX', 3600);

    res.json(responsePayload);
  } catch (error) {
    next(error);
  }
});

// 4. POST /events
router.post('/', authenticateToken, requireRoles(['organizer', 'admin']), validateRequest(createEventSchema), async (req, res, next) => {
  try {
    const eventData = req.body;
    const [newEvent] = await db.insert(events).values({
      ...eventData,
      organizerId: req.user!.id,
      status: 'pending',
    }).returning();

    // Invalidate main event list cache
    await redis.del('events:list');

    res.status(201).json({
      success: true,
      data: newEvent,
    });
  } catch (error) {
    next(error);
  }
});

// 5. PUT /events/:id
router.put('/:id', authenticateToken, requireRoles(['organizer', 'admin']), validateRequest(updateEventSchema), async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const event = await db.query.events.findFirst({
      where: eq(events.id, eventId),
    });

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    if (req.user!.role !== 'admin' && event.organizerId !== req.user!.id) {
      throw new ForbiddenError('Unauthorized: you do not own this event');
    }

    const [updatedEvent] = await db
      .update(events)
      .set({
        ...req.body,
        updatedAt: new Date(),
      })
      .where(eq(events.id, eventId))
      .returning();

    // Invalidate caches
    await redis.del('events:list', `events:detail:${eventId}`);

    res.json({
      success: true,
      data: updatedEvent,
    });
  } catch (error) {
    next(error);
  }
});

// 6. DELETE /events/:id
router.delete('/:id', authenticateToken, requireRoles(['organizer', 'admin']), async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const event = await db.query.events.findFirst({
      where: eq(events.id, eventId),
    });

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    if (req.user!.role !== 'admin' && event.organizerId !== req.user!.id) {
      throw new ForbiddenError('Unauthorized: you do not own this event');
    }

    // Retrieve all ticket holders to notify them asynchronously
    const attendees = await db.select().from(tickets).where(eq(tickets.eventId, eventId));

    // Delete the event
    await db.delete(events).where(eq(events.id, eventId));

    // Queue notifications for each attendee
    for (const attendee of attendees) {
      await notificationQueue.add('broadcast-cancellation', {
        eventId,
        userId: attendee.attendeeId,
        message: `The event "${event.title}" has been cancelled.`,
      });
    }

    // Invalidate caches
    await redis.del('events:list', `events:detail:${eventId}`);

    res.json({
      success: true,
      message: 'Event deleted and attendees notified successfully',
    });
  } catch (error) {
    next(error);
  }
});

// 7. PATCH /admin/events/:id/moderation
router.patch('/:id/moderation', authenticateToken, requireRoles(['admin']), validateRequest(moderationSchema), async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const { status } = req.body;

    const event = await db.query.events.findFirst({
      where: eq(events.id, eventId),
    });

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    const [updatedEvent] = await db
      .update(events)
      .set({ status, updatedAt: new Date() })
      .where(eq(events.id, eventId))
      .returning();

    await redis.del('events:list', `events:detail:${eventId}`);

    res.json({
      success: true,
      data: updatedEvent,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
