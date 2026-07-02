import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db';
import { reviews, events } from '../../db/schema';
import { eq, avg, count } from 'drizzle-orm';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validation';
import { BadRequestError, NotFoundError } from '../../errors/custom-errors';
import { redis } from '../../config/redis';

const router = Router();

const createReviewSchema = z.object({
  body: z.object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().min(1),
  }),
});

router.post('/events/:id/reviews', authenticateToken, requireRoles(['user', 'organizer', 'admin']), validateRequest(createReviewSchema), async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const { rating, comment } = req.body;

    const event = await db.query.events.findFirst({
      where: eq(events.id, eventId),
    });

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    const [newReview] = await db.insert(reviews).values({
      eventId,
      userId: req.user!.id,
      rating,
      comment,
    }).returning();

    // Recalculate average rating & reviewsCount directly for high integrity
    const reviewsStats = await db
      .select({
        avgRating: avg(reviews.rating),
        totalReviews: count(reviews.id),
      })
      .from(reviews)
      .where(eq(reviews.eventId, eventId));

    const avgVal = parseFloat(reviewsStats[0]?.avgRating || '0');
    const totalCount = reviewsStats[0]?.totalReviews || 0;

    await db
      .update(events)
      .set({
        rating: avgVal,
        reviewsCount: totalCount,
      })
      .where(eq(events.id, eventId));

    // Clear caches
    await redis.del('events:list', `events:detail:${eventId}`);

    res.status(201).json({
      success: true,
      data: newReview,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
