import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db';
import { tickets, events, users } from '../../db/schema';
import { eq, and } from 'drizzle-orm';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validation';
import { ticketQueue, emailQueue } from '../../queue';
import { BadRequestError, NotFoundError, ForbiddenError } from '../../errors/custom-errors';
import crypto from 'crypto';

const router = Router();

const bookTicketSchema = z.object({
  body: z.object({
    eventId: z.string().uuid(),
  }),
});

const verifyTicketSchema = z.object({
  body: z.object({
    ticketNumber: z.string().min(1),
  }),
});

const broadcastSchema = z.object({
  body: z.object({
    subject: z.string().min(1),
    message: z.string().min(1),
  }),
});

// Book/RSVP ticket
router.post('/', authenticateToken, requireRoles(['user', 'organizer', 'admin']), validateRequest(bookTicketSchema), async (req, res, next) => {
  try {
    const { eventId } = req.body;

    const event = await db.query.events.findFirst({
      where: eq(events.id, eventId),
    });

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    if (event.seatsLeft !== null && event.seatsLeft <= 0) {
      throw new BadRequestError('No seats left for this event');
    }

    // Check if user already booked
    const existing = await db.query.tickets.findFirst({
      where: and(eq(tickets.eventId, eventId), eq(tickets.attendeeId, req.user!.id)),
    });

    if (existing && existing.status !== 'cancelled') {
      throw new BadRequestError('You have already booked a ticket for this event');
    }

    const ticketNumber = `#TK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    // Create ticket & decrement seatsLeft
    const newTicket = await db.transaction(async (tx) => {
      if (event.seatsLeft !== null) {
        await tx
          .update(events)
          .set({
            seatsLeft: event.seatsLeft - 1,
            attendeesCount: event.attendeesCount + 1,
          })
          .where(eq(events.id, eventId));
      } else {
        await tx
          .update(events)
          .set({
            attendeesCount: event.attendeesCount + 1,
          })
          .where(eq(events.id, eventId));
      }

      const [t] = await tx
        .insert(tickets)
        .values({
          ticketNumber,
          eventId,
          attendeeId: req.user!.id,
          status: 'active',
        })
        .returning();

      return t;
    });

    // Enqueue async ticket generation & email dispatch
    await ticketQueue.add('generate-ticket', {
      ticketId: newTicket.id,
      attendeeId: req.user!.id,
      eventId,
    });

    await emailQueue.add('send-receipt', {
      to: req.user!.email,
      subject: `RSVP Confirmed: ${event.title}`,
      body: `Hi, your ticket number is ${ticketNumber}. Enjoy the event!`,
    });

    res.status(201).json({
      success: true,
      data: newTicket,
    });
  } catch (error) {
    next(error);
  }
});

// List attendee tickets
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const statusQuery = req.query.status as string;
    const conditions = [eq(tickets.attendeeId, req.user!.id)];

    if (statusQuery) {
      conditions.push(eq(tickets.status, statusQuery as any));
    }

    const list = await db.query.tickets.findMany({
      where: and(...conditions),
      with: {
        event: true,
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

// Verify ticket (Organizer only)
router.post('/verify', authenticateToken, requireRoles(['organizer', 'admin']), validateRequest(verifyTicketSchema), async (req, res, next) => {
  try {
    const { ticketNumber } = req.body;

    const ticket = await db.query.tickets.findFirst({
      where: eq(tickets.ticketNumber, ticketNumber),
      with: {
        event: true,
      },
    });

    if (!ticket) {
      throw new NotFoundError('Ticket not found');
    }

    if (req.user!.role !== 'admin' && ticket.event.organizerId !== req.user!.id) {
      throw new ForbiddenError('Unauthorized: you do not organize this event');
    }

    if (ticket.status !== 'active') {
      throw new BadRequestError(`Ticket is already ${ticket.status}`);
    }

    const [updatedTicket] = await db
      .update(tickets)
      .set({ status: 'used', updatedAt: new Date() })
      .where(eq(tickets.id, ticket.id))
      .returning();

    res.json({
      success: true,
      message: 'Ticket verified successfully',
      data: updatedTicket,
    });
  } catch (error) {
    next(error);
  }
});

// List attendees (Organizer only)
router.get('/events/:id/attendees', authenticateToken, requireRoles(['organizer', 'admin']), async (req, res, next) => {
  try {
    const eventId = req.params.id;

    const event = await db.query.events.findFirst({
      where: eq(events.id, eventId),
    });

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    if (req.user!.role !== 'admin' && event.organizerId !== req.user!.id) {
      throw new ForbiddenError('Unauthorized: you do not organize this event');
    }

    const guestList = await db.query.tickets.findMany({
      where: eq(tickets.eventId, eventId),
      with: {
        attendee: {
          columns: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: guestList.map((g) => ({
        ticketNumber: g.ticketNumber,
        status: g.status,
        purchasedAt: g.purchasedAt,
        attendee: g.attendee,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// Broadcast notification / email to attendees (Organizer only)
router.post('/events/:id/broadcast', authenticateToken, requireRoles(['organizer', 'admin']), validateRequest(broadcastSchema), async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const { subject, message } = req.body;

    const event = await db.query.events.findFirst({
      where: eq(events.id, eventId),
    });

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    if (req.user!.role !== 'admin' && event.organizerId !== req.user!.id) {
      throw new ForbiddenError('Unauthorized: you do not organize this event');
    }

    const guestList = await db.query.tickets.findMany({
      where: eq(tickets.eventId, eventId),
      with: {
        attendee: true,
      },
    });

    for (const guest of guestList) {
      if (guest.attendee.email) {
        await emailQueue.add('broadcast-email', {
          to: guest.attendee.email,
          subject: `[Event Update] ${event.title}: ${subject}`,
          body: message,
        });
      }
    }

    res.json({
      success: true,
      message: `Successfully broadcasted to ${guestList.length} attendees`,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
