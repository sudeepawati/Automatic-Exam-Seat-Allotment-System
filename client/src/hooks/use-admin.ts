import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

export function useAdminStudents() {
  return useQuery({
    queryKey: [api.admin.students.path],
    queryFn: async () => {
      const res = await fetch(api.admin.students.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch students");
      return api.admin.students.responses[200].parse(await res.json());
    },
  });
}

export function useAdminTeachers() {
  return useQuery({
    queryKey: [api.admin.teachers.path],
    queryFn: async () => {
      const res = await fetch(api.admin.teachers.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch teachers");
      return api.admin.teachers.responses[200].parse(await res.json());
    },
  });
}

export function useAddTeacher() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: z.infer<typeof api.admin.addTeacher.input>) => {
      const validated = api.admin.addTeacher.input.parse(data);
      const res = await fetch(api.admin.addTeacher.path, {
        method: api.admin.addTeacher.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to add teacher");
      }
      return api.admin.addTeacher.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admin.teachers.path] });
      toast({ title: "Success", description: "Teacher added successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}

export function useAllotSeats() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.admin.allot.path, {
        method: api.admin.allot.method,
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to allot seats");
      }
      return api.admin.allot.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      toast({ 
        title: "Allotment Complete", 
        description: `Created ${data.roomsCreated} rooms and allotted ${data.studentsAllotted} students.` 
      });
    },
    onError: (error: Error) => {
      toast({ title: "Allotment Failed", description: error.message, variant: "destructive" });
    }
  });
}
