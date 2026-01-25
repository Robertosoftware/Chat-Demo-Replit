import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InteractionInput } from "@shared/routes";

export function useInteractions() {
  return useQuery({
    queryKey: [api.interactions.list.path],
    queryFn: async () => {
      const res = await fetch(api.interactions.list.path);
      if (!res.ok) throw new Error("Failed to fetch interactions");
      return api.interactions.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateInteraction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InteractionInput) => {
      const res = await fetch(api.interactions.create.path, {
        method: api.interactions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create interaction");
      return api.interactions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.interactions.list.path] });
    },
  });
}

export function useDeleteInteraction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (interactionId: number) => {
      const res = await fetch(api.interactions.delete.path.replace(":id", String(interactionId)), {
        method: api.interactions.delete.method,
      });
      if (!res.ok) throw new Error("Failed to delete interaction");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.interactions.list.path] });
    },
  });
}
