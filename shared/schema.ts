import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const em_users = pgTable("em_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default('Attendee'), // Super Admin, Event Manager, Attendee
  email: text("email"),
  company: text("company"),
  vertical: text("vertical"),
  designation: text("designation"),
});

export const em_events = pgTable("em_events", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  startTime: text("start_time"),
  endTime: text("end_time"),
  location: text("location").notNull(),
  locationLink: text("location_link"),
  description: text("description"),
  eventManagerId: integer("event_manager_id"),
  createdBy: integer("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  ePassPublished: boolean("e_pass_published").default(false),
  schedulePublished: boolean("schedule_published").default(false),
});

export const em_attendees = pgTable("em_attendees", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  attendeeType: text("attendee_type").notNull().default('Non-MSIL'), // MSIL, Non-MSIL
  company: text("company"),
  vertical: text("vertical"),
  designation: text("designation"),
  photoUrl: text("photo_url"),
});

export const em_event_attendees = pgTable("em_event_attendees", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull(),
  attendeeId: integer("attendee_id").notNull(),
  zone: text("zone"),
  seatingType: text("seating_type"),
  attendanceStatus: text("attendance_status").notNull().default('Absent'),
  attendanceScanTime: timestamp("attendance_scan_time"),
});

export const em_invitationBatches = pgTable("em_invitation_batches", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  attachmentUrl: text("attachment_url"),
  isTemplate: boolean("is_template").default(false),
});

export const em_invitationStatuses = pgTable("em_invitation_statuses", {
  id: serial("id").primaryKey(),
  batchId: integer("batch_id").notNull(),
  attendeeId: integer("attendee_id").notNull(),
  status: text("status").notNull(), // Pending, Sent, Failed
});

export const em_scheduleItems = pgTable("em_schedule_items", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull(),
  date: text("date").notNull(),
  agendaTitle: text("agenda_title").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
});

export const em_eventLayouts = pgTable("em_event_layouts", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull(),
  pdfRef: text("pdf_ref"),
  fileName: text("file_name"),
  imageData: text("image_data"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

export const em_safetyGuidelines = pgTable("em_safety_guidelines", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull(),
  content: text("content").notNull(),
  isDos: boolean("is_dos").default(true), // true = Do's, false = Don'ts
});

export const em_queries = pgTable("em_queries", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull(),
  attendeeId: integer("attendee_id"),
  attendeeName: text("attendee_name").notNull(),
  attendeeEmail: text("attendee_email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default('Pending'), // Pending, Responded, Closed
  createdAt: timestamp("created_at").defaultNow(),
});

export const em_queryResponses = pgTable("em_query_responses", {
  id: serial("id").primaryKey(),
  queryId: integer("query_id").notNull(),
  responderUserId: integer("responder_user_id").notNull(),
  responseText: text("response_text").notNull(),
  respondedAt: timestamp("responded_at").defaultNow(),
  emailSendStatus: text("email_send_status").notNull().default('NotSent'), // NotSent, Sent, Failed
});

// Zod Insert Schemas
export const insertUserSchema = createInsertSchema(em_users).omit({ id: true });
export const insertEventSchema = createInsertSchema(em_events).omit({ id: true });
export const insertAttendeeSchema = createInsertSchema(em_attendees).omit({ id: true });
export const insertEventAttendeeSchema = createInsertSchema(em_event_attendees).omit({ id: true });
export const insertInvitationBatchSchema = createInsertSchema(em_invitationBatches).omit({ id: true, createdAt: true });
export const insertScheduleItemSchema = createInsertSchema(em_scheduleItems).omit({ id: true });
export const insertEventLayoutSchema = createInsertSchema(em_eventLayouts).omit({ id: true, uploadedAt: true });
export const insertSafetyGuidelineSchema = createInsertSchema(em_safetyGuidelines).omit({ id: true, eventId: true });
export const insertQuerySchema = createInsertSchema(em_queries).omit({ id: true, status: true, createdAt: true });
export const insertQueryResponseSchema = createInsertSchema(em_queryResponses).omit({ id: true, respondedAt: true, emailSendStatus: true });

// Backward compatibility exports
export const users = em_users;
export const events = em_events;
export const attendees = em_attendees;
export const eventAttendees = em_event_attendees;
export const invitationBatches = em_invitationBatches;
export const invitationStatuses = em_invitationStatuses;
export const scheduleItems = em_scheduleItems;
export const eventLayouts = em_eventLayouts;
export const safetyGuidelines = em_safetyGuidelines;
export const queries = em_queries;
export const queryResponses = em_queryResponses;
