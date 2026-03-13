import { db } from "./db";
import { users, rooms, allotments } from "@shared/schema";
import type { InsertUser, User, InsertRoom, Room, InsertAllotment, Allotment } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsersByRole(role: string): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  
  createRoom(room: InsertRoom): Promise<Room>;
  getRooms(): Promise<Room[]>;
  getRoomByTeacherId(teacherId: number): Promise<Room | undefined>;
  deleteAllRooms(): Promise<void>;
  
  createAllotment(allotment: InsertAllotment): Promise<Allotment>;
  getAllotmentByStudentId(studentId: number): Promise<Allotment | undefined>;
  getAllotmentsByRoomId(roomId: number): Promise<Allotment[]>;
  deleteAllAllotments(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role));
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createRoom(insertRoom: InsertRoom): Promise<Room> {
    const [room] = await db.insert(rooms).values(insertRoom).returning();
    return room;
  }

  async getRooms(): Promise<Room[]> {
    return await db.select().from(rooms);
  }

  async getRoomByTeacherId(teacherId: number): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.teacherId, teacherId));
    return room;
  }

  async deleteAllRooms(): Promise<void> {
    await db.delete(rooms);
  }

  async createAllotment(insertAllotment: InsertAllotment): Promise<Allotment> {
    const [allotment] = await db.insert(allotments).values(insertAllotment).returning();
    return allotment;
  }

  async getAllotmentByStudentId(studentId: number): Promise<Allotment | undefined> {
    const [allotment] = await db.select().from(allotments).where(eq(allotments.studentId, studentId));
    return allotment;
  }

  async getAllotmentsByRoomId(roomId: number): Promise<Allotment[]> {
    return await db.select().from(allotments).where(eq(allotments.roomId, roomId));
  }

  async deleteAllAllotments(): Promise<void> {
    await db.delete(allotments);
  }
}

export const storage = new DatabaseStorage();
