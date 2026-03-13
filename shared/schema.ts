import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  role: text("role", { enum: ["admin", "teacher", "student"] }).notNull(),
  username: text("username").notNull().unique(), // Admin/Teacher username, Student Roll Number
  name: text("name").notNull(),
  password: text("password").notNull(),
});

export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  teacherId: integer("teacher_id").notNull(), // ref to users
});

export const allotments = pgTable("allotments", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  roomId: integer("room_id").notNull(),
  seatNumber: integer("seat_number").notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const insertRoomSchema = createInsertSchema(rooms).omit({ id: true });
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Room = typeof rooms.$inferSelect;

export const insertAllotmentSchema = createInsertSchema(allotments).omit({ id: true });
export type InsertAllotment = z.infer<typeof insertAllotmentSchema>;
export type Allotment = typeof allotments.$inferSelect;

export const studentRegisterSchema = z.object({
  username: z.string().min(1, "Roll Number is required"),
  name: z.string().min(1, "Name is required"),
  password: z.string().min(1, "Password is required"),
  confirmPassword: z.string().min(1, "Confirm Password is required")
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username/Roll Number is required"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["admin", "teacher", "student"]),
});

export type StudentRegisterRequest = z.infer<typeof studentRegisterSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;
