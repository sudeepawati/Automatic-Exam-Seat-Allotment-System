import { z } from 'zod';
import { users, rooms, allotments, studentRegisterSchema, loginSchema } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  unauthorized: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    registerStudent: {
      method: 'POST' as const,
      path: '/api/auth/register-student' as const,
      input: studentRegisterSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: loginSchema,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: { 200: z.void() }
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: { 200: z.custom<typeof users.$inferSelect>().nullable() }
    }
  },
  admin: {
    students: {
      method: 'GET' as const,
      path: '/api/admin/students' as const,
      responses: { 200: z.array(z.custom<typeof users.$inferSelect>()) }
    },
    teachers: {
      method: 'GET' as const,
      path: '/api/admin/teachers' as const,
      responses: { 200: z.array(z.custom<typeof users.$inferSelect>()) }
    },
    addTeacher: {
      method: 'POST' as const,
      path: '/api/admin/teachers' as const,
      input: z.object({
        username: z.string(),
        name: z.string(),
        password: z.string(),
      }),
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    allot: {
      method: 'POST' as const,
      path: '/api/admin/allot' as const,
      responses: {
        200: z.object({ message: z.string(), roomsCreated: z.number(), studentsAllotted: z.number() }),
        400: errorSchemas.validation,
      }
    }
  },
  student: {
    allotment: {
      method: 'GET' as const,
      path: '/api/student/allotment' as const,
      responses: {
        200: z.object({
          room: z.custom<typeof rooms.$inferSelect>(),
          allotment: z.custom<typeof allotments.$inferSelect>()
        }).nullable()
      }
    }
  },
  teacher: {
    room: {
      method: 'GET' as const,
      path: '/api/teacher/room' as const,
      responses: {
        200: z.object({
          room: z.custom<typeof rooms.$inferSelect>(),
          students: z.array(z.object({
            student: z.custom<typeof users.$inferSelect>(),
            seatNumber: z.number()
          }))
        }).nullable()
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
