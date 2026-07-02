import { pgTable, uuid, text, integer, doublePrecision, timestamp, boolean, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const roleEnum = pgEnum('user_role', ['user', 'organizer', 'admin']);
export const userStatusEnum = pgEnum('user_status', ['active', 'suspended']);
export const eventStatusEnum = pgEnum('event_status', ['pending', 'approved', 'rejected', 'cancelled']);
export const ticketStatusEnum = pgEnum('ticket_status', ['active', 'used', 'cancelled', 'waitlisted']);
export const notificationTypeEnum = pgEnum('notification_type', ['alert', 'confirm', 'location', 'friend', 'update', 'cancel']);
export const payoutStatusEnum = pgEnum('payout_status', ['pending', 'processed', 'rejected']);
export const reportTypeEnum = pgEnum('report_type', ['event', 'review']);
export const reportStatusEnum = pgEnum('report_status', ['pending', 'resolved', 'dismissed']);
export const applicationStatusEnum = pgEnum('application_status', ['pending', 'approved', 'rejected']);

// 1. Users Table
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: roleEnum('role').default('user').notNull(),
  status: userStatusEnum('status').default('active').notNull(),
  avatar: text('avatar'),
  bio: text('bio'),
  city: text('city').notNull(),
  interests: text('interests').array(), // Represented as PostgreSQL Text Array
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 2. Categories Table
export const categories = pgTable('categories', {
  id: text('id').primaryKey(), // e.g., 'music', 'tech'
  name: text('name').notNull().unique(),
  icon: text('icon').notNull(), // Vector icon name / class
});

// 3. Events Table
export const events = pgTable('events', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  categoryId: text('category_id').references(() => categories.id).notNull(),
  priceInCents: integer('price_in_cents').default(0).notNull(), // Zero means free
  date: timestamp('date', { mode: 'string' }).notNull(),
  timeSlot: text('time_slot').notNull(), // e.g., "8:00 PM - 2:00 AM"
  location: text('location').notNull(),
  coordinates: text('coordinates'), // Geolocation format "lat,lng" for search
  attendeesCount: integer('attendees_count').default(0).notNull(),
  seatsLeft: integer('seats_left'),
  organizerId: uuid('organizer_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  image: text('image').notNull(), // Image URL hosted on Cloudinary
  rating: doublePrecision('rating').default(0.0),
  reviewsCount: integer('reviews_count').default(0).notNull(),
  status: eventStatusEnum('status').default('pending').notNull(),
  isPublic: boolean('is_public').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 4. Tickets Table
export const tickets = pgTable('tickets', {
  id: uuid('id').defaultRandom().primaryKey(),
  ticketNumber: text('ticket_number').notNull().unique(), // Unique QR-code string identifier
  eventId: uuid('event_id').references(() => events.id, { onDelete: 'cascade' }).notNull(),
  attendeeId: uuid('attendee_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  status: ticketStatusEnum('status').default('active').notNull(),
  purchasedAt: timestamp('purchased_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 5. Reviews Table
export const reviews = pgTable('reviews', {
  id: uuid('id').defaultRandom().primaryKey(),
  eventId: uuid('event_id').references(() => events.id, { onDelete: 'cascade' }).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  rating: integer('rating').notNull(), // 1 to 5 stars
  comment: text('comment').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 6. Notifications Table
export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipientId: uuid('recipient_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: notificationTypeEnum('type').notNull(),
  unread: boolean('unread').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 7. Favorites Table (Saved Events)
export const favorites = pgTable('favorites', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  eventId: uuid('event_id').references(() => events.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 8. Follows Table (Organizer Followers)
export const follows = pgTable('follows', {
  id: uuid('id').defaultRandom().primaryKey(),
  followerId: uuid('follower_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  followedId: uuid('followed_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 9. Audit Logs Table
export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  action: text('action').notNull(),
  details: text('details').notNull(),
  adminId: uuid('admin_id').references(() => users.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 10. Payout Requests Table
export const payoutRequests = pgTable('payout_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  organizerId: uuid('organizer_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  amountInCents: integer('amount_in_cents').notNull(),
  status: payoutStatusEnum('status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 11. Support Tickets Table
export const supportTickets = pgTable('support_tickets', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  resolved: boolean('resolved').default(false).notNull(),
  reply: text('reply'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 12. Reports Table (Flagged Content Moderation)
export const reports = pgTable('reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: reportTypeEnum('type').notNull(),
  targetId: uuid('target_id').notNull(), // Polymorphic reference depending on type (Event or Review ID)
  reason: text('reason').notNull(),
  reportedById: uuid('reported_by_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  status: reportStatusEnum('status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 13. Organizer Applications Table
export const organizerApplications = pgTable('organizer_applications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  businessName: text('business_name').notNull(),
  documentUrl: text('document_url').notNull(),
  status: applicationStatusEnum('status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 14. System Settings Table
export const systemSettings = pgTable('system_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Drizzle Relationships Config
export const usersRelations = relations(users, ({ many }) => ({
  organizedEvents: many(events),
  tickets: many(tickets),
  reviews: many(reviews),
  notifications: many(notifications),
  favorites: many(favorites),
  followers: many(follows, { relationName: 'followedRelation' }),
  following: many(follows, { relationName: 'followerRelation' }),
  payoutRequests: many(payoutRequests),
  supportTickets: many(supportTickets),
  reportsSubmitted: many(reports),
  organizerApplications: many(organizerApplications),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  organizer: one(users, { fields: [events.organizerId], references: [users.id] }),
  category: one(categories, { fields: [events.categoryId], references: [categories.id] }),
  tickets: many(tickets),
  reviews: many(reviews),
  favoritedBy: many(favorites),
}));

export const ticketsRelations = relations(tickets, ({ one }) => ({
  event: one(events, { fields: [tickets.eventId], references: [events.id] }),
  attendee: one(users, { fields: [tickets.attendeeId], references: [users.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  event: one(events, { fields: [reviews.eventId], references: [events.id] }),
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, { fields: [favorites.userId], references: [users.id] }),
  event: one(events, { fields: [favorites.eventId], references: [events.id] }),
}));

export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, { fields: [follows.followerId], references: [users.id], relationName: 'followerRelation' }),
  followed: one(users, { fields: [follows.followedId], references: [users.id], relationName: 'followedRelation' }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  admin: one(users, { fields: [auditLogs.adminId], references: [users.id] }),
}));

export const payoutRequestsRelations = relations(payoutRequests, ({ one }) => ({
  organizer: one(users, { fields: [payoutRequests.organizerId], references: [users.id] }),
}));

export const supportTicketsRelations = relations(supportTickets, ({ one }) => ({
  user: one(users, { fields: [supportTickets.userId], references: [users.id] }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  reportedBy: one(users, { fields: [reports.reportedById], references: [users.id] }),
}));

export const organizerApplicationsRelations = relations(organizerApplications, ({ one }) => ({
  user: one(users, { fields: [organizerApplications.userId], references: [users.id] }),
}));
