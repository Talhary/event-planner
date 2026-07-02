import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db';
import { reports, events, reviews } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validation';
import { NotFoundError } from '../../errors/custom-errors';
import { redis } from '../../config/redis';

const router = Router();

const createReportSchema = z.object({
  body: z.object({
    type: z.enum(['event', 'review']),
    targetId: z.string().uuid(),
    reason: z.string().min(1),
  }),
});

const updateReportSchema = z.object({
  body: z.object({
    status: z.enum(['resolved', 'dismissed']),
  }),
});

// Flag content
router.post('/', authenticateToken, validateRequest(createReportSchema), async (req, res, next) => {
  try {
    const { type, targetId, reason } = req.body;

    if (type === 'event') {
      const event = await db.query.events.findFirst({ where: eq(events.id, targetId) });
      if (!event) throw new NotFoundError('Event not found');
    } else {
      const rev = await db.query.reviews.findFirst({ where: eq(reviews.id, targetId) });
      if (!rev) throw new NotFoundError('Review not found');
    }

    const [newReport] = await db.insert(reports).values({
      type,
      targetId,
      reason,
      reportedById: req.user!.id,
      status: 'pending',
    }).returning();

    res.status(201).json({
      success: true,
      data: newReport,
    });
  } catch (error) {
    next(error);
  }
});

// List reports (Admin only)
router.get('/admin', authenticateToken, requireRoles(['admin']), async (req, res, next) => {
  try {
    const list = await db.query.reports.findMany({
      with: {
        reportedBy: {
          columns: {
            id: true,
            name: true,
            email: true,
          },
        },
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

// Resolve report (Admin only)
router.patch('/admin/:id', authenticateToken, requireRoles(['admin']), validateRequest(updateReportSchema), async (req, res, next) => {
  try {
    const reportId = req.params.id;
    const { status } = req.body;

    const rep = await db.query.reports.findFirst({
      where: eq(reports.id, reportId),
    });

    if (!rep) {
      throw new NotFoundError('Report not found');
    }

    const [updatedReport] = await db
      .update(reports)
      .set({ status, updatedAt: new Date() })
      .where(eq(reports.id, reportId))
      .returning();

    // If resolved and target should be deleted/hidden, handle that
    if (status === 'resolved') {
      if (rep.type === 'event') {
        // Delete or reject event
        await db.delete(events).where(eq(events.id, rep.targetId));
        await redis.del('events:list', `events:detail:${rep.targetId}`);
      } else {
        // Delete review
        await db.delete(reviews).where(eq(reviews.id, rep.targetId));
      }
    }

    res.json({
      success: true,
      data: updatedReport,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
