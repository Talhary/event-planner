import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db';
import { users, events, tickets, auditLogs, notifications } from '../../db/schema';
import { eq, and, sql, count } from 'drizzle-orm';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validation';
import { notificationQueue } from '../../queue';

const router = Router();

const broadcastSchema = z.object({
  body: z.object({
    targetRole: z.enum(['All', 'Attendee', 'Organizer']),
    title: z.string().min(1),
    message: z.string().min(1),
  }),
});

// Admin Stats
router.get('/stats', authenticateToken, requireRoles(['admin']), async (req, res, next) => {
  try {
    const totalUsersResult = await db.select({ value: count() }).from(users);
    const totalOrganizersResult = await db.select({ value: count() }).from(users).where(eq(users.role, 'organizer'));
    const totalEventsResult = await db.select({ value: count() }).from(events);

    // Sum revenue from tickets
    const revenueResult = await db
      .select({
        totalRevenue: sql<number>`cast(sum(${events.priceInCents}) as integer)`,
      })
      .from(tickets)
      .innerJoin(events, eq(tickets.eventId, events.id));

    // Popular categories percentage estimation
    const categoriesShare = await db
      .select({
        categoryId: events.categoryId,
        count: sql<number>`cast(count(${events.id}) as integer)`,
      })
      .from(events)
      .groupBy(events.categoryId);

    const totalEvents = totalEventsResult[0]?.value || 1;
    const categoryPercentages = categoriesShare.map((cat) => ({
      categoryId: cat.categoryId,
      percentage: Math.round(((cat.count || 0) / totalEvents) * 100),
    }));

    res.json({
      success: true,
      data: {
        totalUsers: totalUsersResult[0]?.value || 0,
        activeOrganizers: totalOrganizersResult[0]?.value || 0,
        eventsCreated: totalEventsResult[0]?.value || 0,
        revenueInCents: revenueResult[0]?.totalRevenue || 0,
        popularCategories: categoryPercentages,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Organizer Stats
router.get('/organizer/stats', authenticateToken, requireRoles(['organizer', 'admin']), async (req, res, next) => {
  try {
    const organizerId = req.user!.id;

    const totalEventsResult = await db
      .select({ value: count() })
      .from(events)
      .where(eq(events.organizerId, organizerId));

    // Sum registrations
    const totalRegistrationsResult = await db
      .select({ value: count() })
      .from(tickets)
      .innerJoin(events, eq(tickets.eventId, events.id))
      .where(eq(events.organizerId, organizerId));

    // Calculate revenue
    const revenueResult = await db
      .select({
        totalRevenue: sql<number>`cast(sum(${events.priceInCents}) as integer)`,
      })
      .from(tickets)
      .innerJoin(events, eq(tickets.eventId, events.id))
      .where(eq(events.organizerId, organizerId));

    // Fetch recent registrations
    const recentRegistrations = await db.query.tickets.findMany({
      limit: 5,
      orderBy: (tickets, { desc }) => [desc(tickets.purchasedAt)],
      with: {
        event: {
          columns: {
            title: true,
          },
        },
        attendee: {
          columns: {
            name: true,
            email: true,
          },
        },
      },
      where: (t, { eq }) => sql`${t.eventId} IN (SELECT id FROM events WHERE organizer_id = ${organizerId})`,
    });

    res.json({
      success: true,
      data: {
        totalEvents: totalEventsResult[0]?.value || 0,
        registrationsCount: totalRegistrationsResult[0]?.value || 0,
        revenueInCents: revenueResult[0]?.totalRevenue || 0,
        recentRegistrations: recentRegistrations.map((r) => ({
          ticketNumber: r.ticketNumber,
          purchasedAt: r.purchasedAt,
          eventTitle: r.event.title,
          attendeeName: r.attendee.name,
          attendeeEmail: r.attendee.email,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Audit Logs (Admin only)
router.get('/audit-logs', authenticateToken, requireRoles(['admin']), async (req, res, next) => {
  try {
    const logs = await db.query.auditLogs.findMany({
      orderBy: [sql`created_at DESC`],
      with: {
        admin: {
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
      data: logs,
    });
  } catch (error) {
    next(error);
  }
});

// Admin Broadcast System-wide Notification
router.post('/notifications/broadcast', authenticateToken, requireRoles(['admin']), validateRequest(broadcastSchema), async (req, res, next) => {
  try {
    const { targetRole, title, message } = req.body;

    let targetUsers;
    if (targetRole === 'Attendee') {
      targetUsers = await db.query.users.findMany({ where: eq(users.role, 'user') });
    } else if (targetRole === 'Organizer') {
      targetUsers = await db.query.users.findMany({ where: eq(users.role, 'organizer') });
    } else {
      targetUsers = await db.query.users.findMany();
    }

    // Insert notification records in DB and trigger BullMQ task
    for (const u of targetUsers) {
      await db.insert(notifications).values({
        recipientId: u.id,
        title,
        message,
        type: 'alert',
      });

      await notificationQueue.add('broadcast-system', {
        userId: u.id,
        title,
        message,
      });
    }

    // Log admin audit activity
    await db.insert(auditLogs).values({
      action: 'SYSTEM_BROADCAST',
      details: `Broadcast sent to ${targetRole}: ${title}`,
      adminId: req.user!.id,
    });

    res.json({
      success: true,
      message: `System notification broadcasted to ${targetUsers.length} users successfully`,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
