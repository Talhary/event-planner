import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db';
import { categories, events } from '../../db/schema';
import { eq, sql } from 'drizzle-orm';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validation';
import { BadRequestError, NotFoundError } from '../../errors/custom-errors';

const router = Router();

const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    icon: z.string().min(1, 'Icon is required'),
  }),
});

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: List categories with event counts
 *     tags: [Categories]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Array of categories
 */
// List categories with event count
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const list = await db
      .select({
        id: categories.id,
        name: categories.name,
        icon: categories.icon,
        eventCount: sql<number>`cast(count(${events.id}) as integer)`,
      })
      .from(categories)
      .leftJoin(events, eq(categories.id, events.categoryId))
      .groupBy(categories.id);

    res.json({
      success: true,
      data: list,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /categories:
 *   post:
 *     summary: Create a new category (Admin only)
 *     tags: [Categories]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - icon
 *             properties:
 *               name:
 *                 type: string
 *               icon:
 *                 type: string
 *     responses:
 *       201:
 *         description: Category created successfully
 */
// Create category (Admin only)
router.post('/', authenticateToken, requireRoles(['admin']), validateRequest(createCategorySchema), async (req, res, next) => {
  try {
    const { name, icon } = req.body;
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const existing = await db.query.categories.findFirst({
      where: eq(categories.id, id),
    });
    if (existing) {
      throw new BadRequestError('Category already exists');
    }

    const [newCat] = await db.insert(categories).values({
      id,
      name,
      icon,
    }).returning();

    res.status(201).json({
      success: true,
      data: newCat,
    });
  } catch (error) {
    next(error);
  }
});

// Delete category (Admin only)
router.delete('/:id', authenticateToken, requireRoles(['admin']), async (req, res, next) => {
  try {
    const { id } = req.params;
    const cat = await db.query.categories.findFirst({
      where: eq(categories.id, id),
    });
    if (!cat) {
      throw new NotFoundError('Category not found');
    }

    await db.delete(categories).where(eq(categories.id, id));

    res.json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
