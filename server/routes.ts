import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { db } from "./db";
import { events, safetyGuidelines } from "@shared/schema";
import { sql, eq } from "drizzle-orm";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.auth.login.path, async (req, res) => {
    const user = await storage.getUserByUsername(req.body.username);
    if (!user || user.password !== req.body.password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    // Set some session or just return user as we're doing "login functionality"
    res.json(user);
  });
  
  app.get(api.auth.me.path, async (req, res) => {
    const user = await storage.getUserByUsername('admin');
    res.json(user);
  });

  app.post(api.auth.logout.path, async (req, res) => {
    res.json({ success: true });
  });

  app.get(api.events.list.path, async (req, res) => {
    const events = await storage.getEvents();
    res.json(events);
  });

  app.get(api.events.get.path, async (req, res) => {
    const event = await storage.getEvent(Number(req.params.id));
    if (!event) return res.status(404).json({ message: 'Not found' });
    res.json(event);
  });

  app.post(api.events.create.path, async (req, res) => {
    try {
      const input = api.events.create.input.parse(req.body);
      const event = await storage.createEvent(input);
      res.status(201).json(event);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.get(api.stats.get.path, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get(api.eventAttendees.list.path, async (req, res) => {
    const attendees = await storage.getEventAttendees(Number(req.params.eventId));
    res.json(attendees);
  });

  app.post(api.eventAttendees.add.path, async (req, res) => {
    try {
      const input = api.eventAttendees.add.input.parse(req.body);
      const attendee = await storage.addEventAttendee(Number(req.params.eventId), input);
      res.status(201).json(attendee);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.put(api.eventAttendees.update.path, async (req, res) => {
    try {
      const input = api.eventAttendees.update.input.parse(req.body);
      const updated = await storage.updateEventAttendee(Number(req.params.id), input);
      res.json(updated);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.post(api.eventAttendees.bulkApprove.path, async (req, res) => {
    try {
      const input = api.eventAttendees.bulkApprove.input.parse(req.body);
      await storage.bulkApproveAttendees(Number(req.params.eventId), input.ids);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.post(api.eventAttendees.bulkAssignZone.path, async (req, res) => {
    try {
      const input = api.eventAttendees.bulkAssignZone.input.parse(req.body);
      await storage.bulkAssignZone(Number(req.params.eventId), input.ids, input.zone);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.post(api.eventAttendees.assignSeating.path, async (req, res) => {
    try {
      const input = api.eventAttendees.assignSeating.input.parse(req.body);
      await storage.assignSeating(Number(req.params.attendeeId), input);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.post(api.invitations.send.path, async (req, res) => {
    try {
      const input = api.invitations.send.input.parse(req.body);
      const result = await storage.createInvitationBatch(Number(req.params.eventId), input);
      res.status(201).json(result);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.post(api.invitations.saveTemplate.path, async (req, res) => {
    try {
      const input = api.invitations.saveTemplate.input.parse(req.body);
      const template = await storage.saveInvitationTemplate(Number(req.params.eventId), input);
      res.status(201).json(template);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.get(api.invitations.getTemplate.path, async (req, res) => {
    const template = await storage.getInvitationTemplate(Number(req.params.eventId));
    res.json(template || null);
  });

  app.post(api.invitations.sendToAttendee.path, async (req, res) => {
    await storage.sendInvitationToAttendee(Number(req.params.eventId), Number(req.params.attendeeId));
    res.json({ success: true });
  });

  app.get(api.schedule.list.path, async (req, res) => {
    const items = await storage.getScheduleItems(Number(req.params.eventId));
    res.json(items);
  });

  app.post(api.schedule.create.path, async (req, res) => {
    try {
      const input = api.schedule.create.input.parse(req.body);
      const item = await storage.createScheduleItem(Number(req.params.eventId), input);
      res.status(201).json(item);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.get(api.safetyGuidelines.list.path, async (req, res) => {
    const items = await storage.getSafetyGuidelines(Number(req.params.eventId));
    res.json(items);
  });

  app.post(api.safetyGuidelines.create.path, async (req, res) => {
    try {
      const input = api.safetyGuidelines.create.input.parse(req.body);
      const item = await storage.createSafetyGuideline(Number(req.params.eventId), input);
      res.status(201).json(item);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.get('/api/events/:eventId/epass/status', async (req, res) => {
    try {
      const event = await storage.getEvent(Number(req.params.eventId));
      res.json({ published: event?.ePassPublished || false });
    } catch (e) {
      res.json({ published: false });
    }
  });

  app.post('/api/events/:eventId/epass/publish', async (req, res) => {
    try {
      await db.update(events)
        .set({ ePassPublished: true })
        .where(eq(events.id, Number(req.params.eventId)));
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message || 'Failed to publish e-pass' });
    }
  });

  app.get('/api/events/:eventId/schedule/status', async (req, res) => {
    try {
      const event = await storage.getEvent(Number(req.params.eventId));
      res.json({ published: event?.schedulePublished || false });
    } catch (e) {
      res.json({ published: false });
    }
  });

  app.post('/api/events/:eventId/schedule/publish', async (req, res) => {
    try {
      await db.update(events)
        .set({ schedulePublished: true })
        .where(eq(events.id, Number(req.params.eventId)));
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message || 'Failed to publish schedule' });
    }
  });

  app.get('/api/events/:eventId/layout/status', async (req, res) => {
    try {
      const layout = await storage.getEventLayout(Number(req.params.eventId));
      res.json({ published: !!layout?.imageData });
    } catch (e) {
      res.json({ published: false });
    }
  });

  app.post('/api/events/:eventId/layout/publish', async (req, res) => {
    try {
      const layout = await storage.getEventLayout(Number(req.params.eventId));
      if (!layout?.imageData) {
        return res.status(400).json({ message: 'No layout uploaded to publish' });
      }
      // Layout is considered published when it exists
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message || 'Failed to publish layout' });
    }
  });

  app.delete('/api/events/:eventId/safety/:id', async (req, res) => {
    try {
      await db.delete(safetyGuidelines)
        .where(sql`${safetyGuidelines.eventId} = ${Number(req.params.eventId)} AND ${safetyGuidelines.id} = ${Number(req.params.id)}`);
      res.json({ success: true });
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Delete failed' });
    }
  });

  app.get(api.eventLayouts.get.path, async (req, res) => {
    const layout = await storage.getEventLayout(Number(req.params.eventId));
    res.json(layout || null);
  });

  app.post(api.eventLayouts.upload.path, async (req, res) => {
    try {
      const input = api.eventLayouts.upload.input.parse(req.body);
      const layout = await storage.uploadEventLayout(Number(req.params.eventId), input);
      res.status(201).json(layout);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.get(api.attendance.list.path, async (req, res) => {
    const list = await storage.getAttendanceList(Number(req.params.eventId));
    res.json(list);
  });

  app.get(api.queries.listAll.path, async (req, res) => {
    const items = await storage.getAllQueries();
    res.json(items);
  });

  app.get(api.queries.listByEvent.path, async (req, res) => {
    const items = await storage.getEventQueries(Number(req.params.eventId));
    res.json(items);
  });

  app.post(api.queries.submit.path, async (req, res) => {
    try {
      const input = api.queries.submit.input.parse(req.body);
      const q = await storage.createQuery(input);
      res.status(201).json(q);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.post(api.queries.respond.path, async (req, res) => {
    try {
      const input = api.queries.respond.input.parse(req.body);
      const r = await storage.respondToQuery(Number(req.params.queryId), input.responseText, 1);
      res.status(201).json(r);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.post(api.queries.sendEmail.path, async (req, res) => {
    await storage.updateQueryEmailStatus(Number(req.params.queryId));
    res.json({ success: true });
  });

  // Seed the DB if no admin exists
  const existingUsers = await storage.getUserByUsername('admin');
  if (!existingUsers) {
    await storage.createUser({
      username: 'admin',
      password: 'admin123',
      role: 'Admin'
    });
    
    const event1 = await storage.createEvent({
      name: "Global Tech Summit 2026",
      startDate: "2026-04-01",
      endDate: "2026-04-04",
      location: "San Francisco Convention Center",
      description: "The largest tech summit."
    });
    
    const event2 = await storage.createEvent({
      name: "Replit Hackathon Finals",
      startDate: "2026-05-10",
      endDate: "2026-05-12",
      location: "Virtual & SF HQ",
      description: "Finalists compete for the grand prize."
    });
    
    await storage.addEventAttendee(event1.id, {
      name: "Alice Johnson",
      email: "alice@example.com",
      phone: "555-0100",
      company: "TechCorp",
      type: "Invited"
    });
    
    await storage.addEventAttendee(event1.id, {
      name: "Bob Smith",
      email: "bob@example.com",
      phone: "555-0200",
      company: "Innovate Inc",
      type: "Self-invited"
    });
    
    await storage.createQuery({
      eventId: event1.id,
      attendeeName: "Alice Johnson",
      attendeeEmail: "alice@example.com",
      subject: "Dietary Requirements",
      message: "Do you offer vegan options?"
    });
  }

  return httpServer;
}