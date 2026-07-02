import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db';
import { payoutRequests, systemSettings } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validation';
import { NotFoundError, ForbiddenError } from '../../errors/custom-errors';

const router = Router();

const requestPayoutSchema = z.object({
  body: z.object({
    amountInCents: z.number().int().positive(),
  }),
});

const commissionSchema = z.object({
  body: z.object({
    commissionRate: z.number().int().min(0).max(100),
  }),
});

// List payouts
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let list;
    if (req.user!.role === 'admin') {
      list = await db.query.payoutRequests.findMany({
        with: {
          organizer: {
            columns: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    } else {
      list = await db.query.payoutRequests.findMany({
        where: eq(payoutRequests.organizerId, req.user!.id),
      });
    }

    res.json({
      success: true,
      data: list,
    });
  } catch (error) {
    next(error);
  }
});

// Request payout
router.post('/', authenticateToken, requireRoles(['organizer']), validateRequest(requestPayoutSchema), async (req, res, next) => {
  try {
    const { amountInCents } = req.body;
    const [payout] = await db
      .insert(payoutRequests)
      .values({
        organizerId: req.user!.id,
        amountInCents,
        status: 'pending',
      })
      .returning();

    res.status(201).json({
      success: true,
      data: payout,
    });
  } catch (error) {
    next(error);
  }
});

// Process payout (Admin only)
router.patch('/admin/:id', authenticateToken, requireRoles(['admin']), async (req, res, next) => {
  try {
    const payoutId = req.params.id;
    const pay = await db.query.payoutRequests.findFirst({
      where: eq(payoutRequests.id, payoutId),
    });

    if (!pay) {
      throw new NotFoundError('Payout request not found');
    }

    const [updatedPayout] = await db
      .update(payoutRequests)
      .set({ status: 'processed', updatedAt: new Date() })
      .where(eq(payoutRequests.id, payoutId))
      .returning();

    res.json({
      success: true,
      data: updatedPayout,
    });
  } catch (error) {
    next(error);
  }
});

// Retrieve commission fee rate (Admin only)
router.get('/admin/commission', authenticateToken, requireRoles(['admin']), async (req, res, next) => {
  try {
    let setting = await db.query.systemSettings.findFirst({
      where: eq(systemSettings.key, 'commission_rate'),
    });

    if (!setting) {
      // Default rate
      const defaultVal = process.env.COMMISSION_RATE || '10';
      [setting] = await db.insert(systemSettings).values({
        key: 'commission_rate',
        value: defaultVal,
      }).returning();
    }

    res.json({
      success: true,
      data: {
        commissionRate: parseInt(setting.value, 10),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update commission fee rate (Admin only)
router.patch('/admin/commission', authenticateToken, requireRoles(['admin']), validateRequest(commissionSchema), async (req, res, next) => {
  try {
    const { commissionRate } = req.body;

    const [updated] = await db
      .insert(systemSettings)
      .values({
        key: 'commission_rate',
        value: commissionRate.toString(),
      })
      .onConflictDoUpdate({
        target: systemSettings.key,
        set: { value: commissionRate.toString(), updatedAt: new Date() },
      })
      .returning();

    res.json({
      success: true,
      data: {
        commissionRate: parseInt(updated.value, 10),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
