import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db';
import { supportTickets } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validation';
import { NotFoundError } from '../../errors/custom-errors';

const router = Router();

const createTicketSchema = z.object({
  body: z.object({
    subject: z.string().min(1),
    message: z.string().min(1),
  }),
});

const replyTicketSchema = z.object({
  body: z.object({
    reply: z.string().min(1),
  }),
});

// Open a ticket
router.post('/', authenticateToken, validateRequest(createTicketSchema), async (req, res, next) => {
  try {
    const { subject, message } = req.body;
    const [ticket] = await db
      .insert(supportTickets)
      .values({
        userId: req.user!.id,
        subject,
        message,
      })
      .returning();

    res.status(201).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
});

// List support tickets
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let list;
    if (req.user!.role === 'admin') {
      list = await db.query.supportTickets.findMany({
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
    } else {
      list = await db.query.supportTickets.findMany({
        where: eq(supportTickets.userId, req.user!.id),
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

// Reply and resolve support ticket (Admin only)
router.post('/admin/:id/reply', authenticateToken, requireRoles(['admin']), validateRequest(replyTicketSchema), async (req, res, next) => {
  try {
    const ticketId = req.params.id;
    const { reply } = req.body;

    const ticket = await db.query.supportTickets.findFirst({
      where: eq(supportTickets.id, ticketId),
    });

    if (!ticket) {
      throw new NotFoundError('Support ticket not found');
    }

    const [updatedTicket] = await db
      .update(supportTickets)
      .set({
        reply,
        resolved: true,
        updatedAt: new Date(),
      })
      .where(eq(supportTickets.id, ticketId))
      .returning();

    res.json({
      success: true,
      data: updatedTicket,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
