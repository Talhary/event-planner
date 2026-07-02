import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db';
import { organizerApplications, users } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validation';
import { BadRequestError, NotFoundError } from '../../errors/custom-errors';

const router = Router();

const applySchema = z.object({
  body: z.object({
    businessName: z.string().min(1),
    documentUrl: z.string().url(),
  }),
});

const handleApplicationSchema = z.object({
  body: z.object({
    status: z.enum(['approved', 'rejected']),
  }),
});

// Submit organizer application
router.post('/', authenticateToken, validateRequest(applySchema), async (req, res, next) => {
  try {
    const { businessName, documentUrl } = req.body;

    const existing = await db.query.organizerApplications.findFirst({
      where: eq(organizerApplications.userId, req.user!.id),
    });

    if (existing && existing.status === 'pending') {
      throw new BadRequestError('You already have a pending application');
    }

    const [app] = await db.insert(organizerApplications).values({
      userId: req.user!.id,
      businessName,
      documentUrl,
      status: 'pending',
    }).returning();

    res.status(201).json({
      success: true,
      data: app,
    });
  } catch (error) {
    next(error);
  }
});

// List organizer applications (Admin only)
router.get('/admin', authenticateToken, requireRoles(['admin']), async (req, res, next) => {
  try {
    const list = await db.query.organizerApplications.findMany({
      with: {
        user: {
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

// Approve or reject organizer application (Admin only)
router.patch('/admin/:id', authenticateToken, requireRoles(['admin']), validateRequest(handleApplicationSchema), async (req, res, next) => {
  try {
    const appId = req.params.id;
    const { status } = req.body;

    const app = await db.query.organizerApplications.findFirst({
      where: eq(organizerApplications.id, appId),
    });

    if (!app) {
      throw new NotFoundError('Application not found');
    }

    const updatedApp = await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(organizerApplications)
        .set({ status, updatedAt: new Date() })
        .where(eq(organizerApplications.id, appId))
        .returning();

      if (status === 'approved') {
        // Elevate user role to organizer
        await tx
          .update(users)
          .set({ role: 'organizer' })
          .where(eq(users.id, app.userId));
      }

      return updated;
    });

    res.json({
      success: true,
      data: updatedApp,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
