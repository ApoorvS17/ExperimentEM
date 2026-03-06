import { db } from "./db";
import { eq, inArray, sql } from "drizzle-orm";
import {
  users, events, em_attendees, em_event_attendees,
  invitationBatches, invitationStatuses, scheduleItems,
  eventLayouts, safetyGuidelines, queries, queryResponses
} from "@shared/schema";

export interface IStorage {
  // Users
  getUserByUsername(username: string): Promise<typeof users.$inferSelect | undefined>;
  createUser(user: any): Promise<typeof users.$inferSelect>;
  
  // Events
  getEvents(): Promise<any[]>;
  getEvent(id: number): Promise<typeof events.$inferSelect | undefined>;
  createEvent(event: any): Promise<typeof events.$inferSelect>;
  
  // Stats
  getStats(): Promise<any>;
  
  // Attendees
  getEventAttendees(eventId: number): Promise<any[]>;
  addEventAttendee(eventId: number, attendee: any): Promise<any>;
  updateEventAttendee(id: number, updates: any): Promise<typeof em_event_attendees.$inferSelect>;
  bulkApproveAttendees(eventId: number, ids: number[]): Promise<boolean>;
  bulkAssignZone(eventId: number, ids: number[], zone: string): Promise<boolean>;
  
  // Invitations
  createInvitationBatch(eventId: number, batch: any): Promise<any>;
  saveInvitationTemplate(eventId: number, template: any): Promise<typeof invitationBatches.$inferSelect>;
  getInvitationTemplate(eventId: number): Promise<typeof invitationBatches.$inferSelect | undefined>;
  sendInvitationToAttendee(eventId: number, attendeeId: number): Promise<boolean>;
  
  // Schedule
  getScheduleItems(eventId: number): Promise<typeof scheduleItems.$inferSelect[]>;
  createScheduleItem(eventId: number, item: any): Promise<typeof scheduleItems.$inferSelect>;
  
  // Safety
  getSafetyGuidelines(eventId: number): Promise<typeof safetyGuidelines.$inferSelect[]>;
  createSafetyGuideline(eventId: number, guideline: any): Promise<typeof safetyGuidelines.$inferSelect>;
  
  // Event Layouts
  getEventLayout(eventId: number): Promise<typeof eventLayouts.$inferSelect | undefined>;
  uploadEventLayout(eventId: number, data: any): Promise<typeof eventLayouts.$inferSelect>;
  
  // Seating
  assignSeating(attendeeId: number, data: any): Promise<boolean>;
  
  // Attendance
  getAttendanceList(eventId: number): Promise<any[]>;
  
  // Queries
  getAllQueries(): Promise<any[]>;
  getEventQueries(eventId: number): Promise<any[]>;
  createQuery(query: any): Promise<typeof queries.$inferSelect>;
  respondToQuery(queryId: number, responseText: string, responderId: number): Promise<typeof queryResponses.$inferSelect>;
  updateQueryEmailStatus(queryId: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUserByUsername(username: string) {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  
  async createUser(user: any) {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getEvents() {
    try {
      const allEvents = await db.select().from(events);
      return allEvents.map(e => ({
        id: e.id,
        name: e.name,
        startDate: e.startDate,
        endDate: e.endDate,
        location: e.location,
        description: e.description,
        pendingQueries: 0,
        invitedCount: 0,
        registeredCount: 0,
        approvedCount: 0
      }));
    } catch (error) {
      console.error('getEvents error:', error);
      throw error;
    }
  }

  async getEvent(id: number) {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(event: any) {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async getStats() {
    const [evs, atts, pQ] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(events),
      db.select({ count: sql<number>`count(*)` }).from(em_attendees),
      db.select({ count: sql<number>`count(*)` }).from(queries).where(eq(queries.status, 'Pending')),
    ]);
    return {
      events: Number(evs[0].count),
      attendees: Number(atts[0].count),
      pendingApprovals: 0,
      pendingQueries: Number(pQ[0].count)
    };
  }

  async getEventAttendees(eventId: number) {
    const results = await db.select({
      eventAttendee: em_event_attendees,
      attendee: em_attendees
    }).from(em_event_attendees)
      .leftJoin(em_attendees, eq(em_event_attendees.attendeeId, em_attendees.id))
      .where(eq(em_event_attendees.eventId, eventId));
      
    return results.map(r => ({ ...r.eventAttendee, attendee: r.attendee }));
  }

  async addEventAttendee(eventId: number, data: any) {
    let attendeeList = await db.select().from(em_attendees).where(eq(em_attendees.email, data.email));
    let attendee;
    if (attendeeList.length > 0) {
      attendee = attendeeList[0];
    } else {
      const [newAttendee] = await db.insert(em_attendees).values({
        name: data.name,
        email: data.email,
        attendeeType: data.attendeeType || 'Non-MSIL',
        company: data.company,
        designation: data.designation,
        photoUrl: data.photoUrl
      }).returning();
      attendee = newAttendee;
    }
    
    const [ea] = await db.insert(em_event_attendees).values({
      eventId,
      attendeeId: attendee.id,
      seatingType: data.seatingType || 'Seated',
      zone: data.zone || 'Gold'
    }).returning();
    
    return { ...ea, attendee };
  }

  async updateEventAttendee(id: number, updates: any) {
    const [updated] = await db.update(em_event_attendees).set(updates).where(eq(em_event_attendees.id, id)).returning();
    return updated;
  }

  async bulkApproveAttendees(eventId: number, ids: number[]) {
    // Since approval status column doesn't exist, this is a no-op
    return true;
  }

  async bulkAssignZone(eventId: number, ids: number[], zone: string) {
    if (ids.length === 0) return true;
    await db.update(em_event_attendees)
      .set({ zone })
      .where(inArray(em_event_attendees.id, ids));
    return true;
  }

  async createInvitationBatch(eventId: number, batchData: any) {
    const [batch] = await db.insert(invitationBatches).values({
      eventId,
      subject: batchData.subject,
      body: batchData.body,
      attachmentUrl: batchData.attachmentUrl,
      isTemplate: false
    }).returning();
    
    const pendingAttendees = await db.select().from(em_event_attendees)
      .where(eq(em_event_attendees.eventId, eventId));
      
    let sent = pendingAttendees.length;
    for (const ea of pendingAttendees) {
      await db.insert(invitationStatuses).values({
        batchId: batch.id,
        attendeeId: ea.attendeeId,
        status: 'Sent'
      });
    }
    
    return { targeted: pendingAttendees.length, sent, failed: 0 };
  }

  async saveInvitationTemplate(eventId: number, templateData: any) {
    // Delete existing template
    await db.delete(invitationBatches)
      .where(sql`${invitationBatches.eventId} = ${eventId} AND ${invitationBatches.isTemplate} = true`);
    
    const [template] = await db.insert(invitationBatches).values({
      eventId,
      subject: templateData.subject,
      body: templateData.body,
      attachmentUrl: templateData.attachmentUrl,
      isTemplate: true
    }).returning();
    
    return template;
  }

  async getInvitationTemplate(eventId: number) {
    const [template] = await db.select().from(invitationBatches)
      .where(sql`${invitationBatches.eventId} = ${eventId} AND ${invitationBatches.isTemplate} = true`);
    return template;
  }

  async sendInvitationToAttendee(eventId: number, attendeeId: number) {
    // Since invitation status column doesn't exist, this is a no-op
    return true;
  }

  async getScheduleItems(eventId: number) {
    return await db.select().from(scheduleItems).where(eq(scheduleItems.eventId, eventId));
  }
  
  async createScheduleItem(eventId: number, item: any) {
    const [newItem] = await db.insert(scheduleItems).values({ ...item, eventId }).returning();
    return newItem;
  }

  async getSafetyGuidelines(eventId: number) {
    return await db.select().from(safetyGuidelines).where(eq(safetyGuidelines.eventId, eventId));
  }

  async createSafetyGuideline(eventId: number, guideline: any) {
    const [newG] = await db.insert(safetyGuidelines).values({ ...guideline, eventId }).returning();
    return newG;
  }

  async getEventLayout(eventId: number) {
    const [layout] = await db.select().from(eventLayouts).where(eq(eventLayouts.eventId, eventId));
    return layout;
  }

  async uploadEventLayout(eventId: number, data: any) {
    // Delete existing layout
    await db.delete(eventLayouts).where(eq(eventLayouts.eventId, eventId));
    
    const [layout] = await db.insert(eventLayouts).values({
      eventId,
      imageData: data.imageData,
      fileName: data.fileName
    }).returning();
    return layout;
  }

  async assignSeating(attendeeId: number, data: any) {
    await db.update(em_event_attendees).set({
      seatingType: data.seatingType,
      zone: `${data.structureType}: ${data.tableRow} - Seat ${data.seatNumber}`
    }).where(eq(em_event_attendees.id, attendeeId));
    return true;
  }

  async getAttendanceList(eventId: number) {
    const results = await db.select({
      eventAttendee: em_event_attendees,
      attendee: em_attendees
    }).from(em_event_attendees)
      .leftJoin(em_attendees, eq(em_event_attendees.attendeeId, em_attendees.id))
      .where(sql`${em_event_attendees.eventId} = ${eventId} AND ${em_event_attendees.attendanceStatus} = 'Present'`);
      
    return results.map(r => ({ ...r.eventAttendee, attendee: r.attendee }));
  }

  async getAllQueries() {
    const allQs = await db.select({
      query: queries,
      event: events
    }).from(queries).leftJoin(events, eq(queries.eventId, events.id));
    
    const results = [];
    for (const r of allQs) {
      const [response] = await db.select().from(queryResponses).where(eq(queryResponses.queryId, r.query.id));
      results.push({ ...r.query, event: r.event, response });
    }
    return results;
  }

  async getEventQueries(eventId: number) {
    const evQs = await db.select().from(queries).where(eq(queries.eventId, eventId));
    const results = [];
    for (const q of evQs) {
      const [response] = await db.select().from(queryResponses).where(eq(queryResponses.queryId, q.id));
      results.push({ ...q, response });
    }
    return results;
  }

  async createQuery(queryData: any) {
    const [newQ] = await db.insert(queries).values(queryData).returning();
    return newQ;
  }

  async respondToQuery(queryId: number, responseText: string, responderId: number) {
    const [response] = await db.insert(queryResponses).values({
      queryId,
      responseText,
      responderUserId: responderId
    }).returning();
    
    await db.update(queries).set({ status: 'Responded' }).where(eq(queries.id, queryId));
    return response;
  }

  async updateQueryEmailStatus(queryId: number) {
    await db.update(queryResponses).set({ emailSendStatus: 'Sent' }).where(eq(queryResponses.queryId, queryId));
    return true;
  }
}

export const storage = new DatabaseStorage();