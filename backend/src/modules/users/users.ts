import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db';
import { users, favorites, follows, events } from '../../db/schema';
import { eq, and } from 'drizzle-orm';
import { authenticateToken } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validation';
import { BadRequestError, NotFoundError } from '../../errors/custom-errors';

const router = Router();

const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    avatar: z.string().url().optional().nullable(),
    bio: z.string().optional().nullable(),
    city: z.string().min(1).optional(),
    interests: z.array(z.string()).optional(),
  }),
});

// Profile Details
router.get('/profile', authenticateToken, async (req, res, next) => {
  try {
    const user = await db.query.users.findFirst({
      where: eq(users.id, req.user!.id),
    });
    if (!user) {
      throw new NotFoundError('User not found');
    }
    const { passwordHash, ...profile } = user;
    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
});

// Update Profile
router.post('/profile', authenticateToken, validateRequest(updateProfileSchema), async (req, res, next) => {
  try {
    const updateData = req.body;
    const [updatedUser] = await db
      .update(users)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(users.id, req.user!.id))
      .returning();

    const { passwordHash, ...profile } = updatedUser;
    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
});

// Favorite Event
router.post('/favorites/:id', authenticateToken, async (req, res, next) => {
  try {
    const eventId = req.params.id;

    // Check if event exists
    const event = await db.query.events.findFirst({
      where: eq(events.id, eventId),
    });
    if (!event) {
      throw new NotFoundError('Event not found');
    }

    const existing = await db.query.favorites.findFirst({
      where: and(eq(favorites.userId, req.user!.id), eq(favorites.eventId, eventId)),
    });

    if (existing) {
      return res.json({ success: true, message: 'Already favorited' });
    }

    await db.insert(favorites).values({
      userId: req.user!.id,
      eventId,
    });

    res.json({
      success: true,
      message: 'Event added to favorites',
    });
  } catch (error) {
    next(error);
  }
});

// Remove Favorite Event
router.delete('/favorites/:id', authenticateToken, async (req, res, next) => {
  try {
    const eventId = req.params.id;
    await db
      .delete(favorites)
      .where(and(eq(favorites.userId, req.user!.id), eq(favorites.eventId, eventId)));

    res.json({
      success: true,
      message: 'Event removed from favorites',
    });
  } catch (error) {
    next(error);
  }
});

// List Saved/Favorite Events
router.get('/favorites', authenticateToken, async (req, res, next) => {
  try {
    const userFavorites = await db.query.favorites.findMany({
      where: eq(favorites.userId, req.user!.id),
      with: {
        event: true,
      },
    });

    res.json({
      success: true,
      data: userFavorites.map((fav) => fav.event),
    });
  } catch (error) {
    next(error);
  }
});

// Follow Organizer
router.post('/follow/:id', authenticateToken, async (req, res, next) => {
  try {
    const followedId = req.params.id;
    if (followedId === req.user!.id) {
      throw new BadRequestError('You cannot follow yourself');
    }

    const organizer = await db.query.users.findFirst({
      where: eq(users.id, followedId),
    });

    if (!organizer) {
      throw new NotFoundError('Organizer not found');
    }

    const existing = await db.query.follows.findFirst({
      where: and(eq(follows.followerId, req.user!.id), eq(follows.followedId, followedId)),
    });

    if (existing) {
      return res.json({ success: true, message: 'Already following' });
    }

    await db.insert(follows).values({
      followerId: req.user!.id,
      followedId,
    });

    res.json({
      success: true,
      message: 'Successfully followed organizer',
    });
  } catch (error) {
    next(error);
  }
});

// Unfollow Organizer
router.delete('/follow/:id', authenticateToken, async (req, res, next) => {
  try {
    const followedId = req.params.id;
    await db
      .delete(follows)
      .where(and(eq(follows.followerId, req.user!.id), eq(follows.followedId, followedId)));

    res.json({
      success: true,
      message: 'Successfully unfollowed organizer',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
