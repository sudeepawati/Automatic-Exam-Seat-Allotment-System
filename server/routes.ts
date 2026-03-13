import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";

const SessionStore = MemoryStore(session);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Session setup
  app.use(session({
    cookie: { maxAge: 86400000 },
    store: new SessionStore({
      checkPeriod: 86400000 // prune expired entries every 24h
    }),
    resave: false,
    saveUninitialized: false,
    secret: process.env.SESSION_SECRET || 'keyboard cat'
  }));

  // Create admin if not exists
  const existingAdmin = await storage.getUserByUsername('admin');
  if (!existingAdmin) {
    await storage.createUser({
      username: 'admin',
      password: 'adminpassword',
      name: 'System Administrator',
      role: 'admin'
    });
  }

  // Helper middleware for auth
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.userId) return res.status(401).json({ message: 'Unauthorized' });
    next();
  };
  const requireRole = (role: string) => (req: any, res: any, next: any) => {
    if (req.session.role !== role) return res.status(403).json({ message: 'Forbidden' });
    next();
  };

  // Auth Routes
  app.post(api.auth.registerStudent.path, async (req, res) => {
    try {
      const input = api.auth.registerStudent.input.parse(req.body);
      
      const existingUser = await storage.getUserByUsername(input.username);
      if (existingUser) {
        return res.status(400).json({ message: "Roll Number already registered", field: "username" });
      }

      const user = await storage.createUser({
        username: input.username,
        name: input.name,
        password: input.password,
        role: "student"
      });

      req.session.userId = user.id;
      req.session.role = user.role;
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByUsername(input.username);
      
      if (!user || user.password !== input.password || user.role !== input.role) {
        return res.status(401).json({ message: "Invalid credentials or incorrect role" });
      }

      req.session.userId = user.id;
      req.session.role = user.role;
      res.status(200).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.status(200).send();
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!req.session.userId) return res.status(200).json(null);
    const user = await storage.getUser(req.session.userId);
    res.status(200).json(user || null);
  });

  // Admin Routes
  app.get(api.admin.students.path, requireAuth, requireRole('admin'), async (req, res) => {
    const students = await storage.getUsersByRole('student');
    res.status(200).json(students);
  });

  app.get(api.admin.teachers.path, requireAuth, requireRole('admin'), async (req, res) => {
    const teachers = await storage.getUsersByRole('teacher');
    res.status(200).json(teachers);
  });

  app.post(api.admin.addTeacher.path, requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const input = api.admin.addTeacher.input.parse(req.body);
      const existingUser = await storage.getUserByUsername(input.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists", field: "username" });
      }

      const teacher = await storage.createUser({
        username: input.username,
        name: input.name,
        password: input.password,
        role: "teacher"
      });
      res.status(201).json(teacher);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.admin.allot.path, requireAuth, requireRole('admin'), async (req, res) => {
    // 1. Get all students and teachers
    const students = await storage.getUsersByRole('student');
    const teachers = await storage.getUsersByRole('teacher');

    if (students.length === 0) {
      return res.status(400).json({ message: "No students registered yet." });
    }

    const neededRooms = Math.ceil(students.length / 15);
    
    if (teachers.length < neededRooms) {
      return res.status(400).json({ message: `Not enough teachers. Need ${neededRooms} teachers for ${students.length} students (max 15 per room), but only have ${teachers.length}.` });
    }

    // 2. Clear old allotments and rooms
    await storage.deleteAllAllotments();
    await storage.deleteAllRooms();

    // 3. Shuffle students randomly
    const shuffledStudents = [...students].sort(() => Math.random() - 0.5);

    let studentsAllotted = 0;
    let roomsCreated = 0;

    // 4. Create rooms and assign students
    for (let i = 0; i < neededRooms; i++) {
      const roomTeacher = teachers[i];
      const room = await storage.createRoom({
        name: `Room ${i + 1}`,
        teacherId: roomTeacher.id
      });
      roomsCreated++;

      const studentsForThisRoom = shuffledStudents.slice(i * 15, (i + 1) * 15);
      
      for (let j = 0; j < studentsForThisRoom.length; j++) {
        await storage.createAllotment({
          roomId: room.id,
          studentId: studentsForThisRoom[j].id,
          seatNumber: j + 1
        });
        studentsAllotted++;
      }
    }

    res.status(200).json({
      message: "Allocation successful",
      roomsCreated,
      studentsAllotted
    });
  });

  // Student Routes
  app.get(api.student.allotment.path, requireAuth, requireRole('student'), async (req, res) => {
    const allotment = await storage.getAllotmentByStudentId(req.session.userId);
    if (!allotment) {
      return res.status(200).json(null);
    }

    const rooms = await storage.getRooms();
    const room = rooms.find(r => r.id === allotment.roomId);

    if (!room) return res.status(200).json(null);

    res.status(200).json({ room, allotment });
  });

  // Teacher Routes
  app.get(api.teacher.room.path, requireAuth, requireRole('teacher'), async (req, res) => {
    const room = await storage.getRoomByTeacherId(req.session.userId);
    if (!room) {
      return res.status(200).json(null);
    }

    const allotments = await storage.getAllotmentsByRoomId(room.id);
    const studentsData = [];

    for (const allot of allotments) {
      const student = await storage.getUser(allot.studentId);
      if (student) {
        studentsData.push({
          student,
          seatNumber: allot.seatNumber
        });
      }
    }

    // Sort by seat number
    studentsData.sort((a, b) => a.seatNumber - b.seatNumber);

    res.status(200).json({
      room,
      students: studentsData
    });
  });

  return httpServer;
}
