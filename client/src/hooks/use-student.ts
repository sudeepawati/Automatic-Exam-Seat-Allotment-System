import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useStudentAllotment() {
  return useQuery({
    queryKey: [api.student.allotment.path],
    queryFn: async () => {
      const res = await fetch(api.student.allotment.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch allotment");
      return api.student.allotment.responses[200].parse(await res.json());
    },
  });
}
