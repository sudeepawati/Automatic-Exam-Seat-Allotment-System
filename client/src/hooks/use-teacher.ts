import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useTeacherRoom() {
  return useQuery({
    queryKey: [api.teacher.room.path],
    queryFn: async () => {
      const res = await fetch(api.teacher.room.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch room details");
      return api.teacher.room.responses[200].parse(await res.json());
    },
  });
}
