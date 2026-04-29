import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function useAuthUser() {
  const me = useQuery(api.users.me);
  return me ?? null;
}
